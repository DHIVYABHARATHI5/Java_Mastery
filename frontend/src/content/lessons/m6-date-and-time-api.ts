import type { Lesson } from '../types'

export const dateAndTimeApi: Lesson = {
  slug: 'm6-date-and-time-api',
  javaVersion: 'Java 8+ (java.time package, JSR-310)',
  readMinutes: 25,
  kidExplanation:
    'Think about a calendar hanging on the wall and a clock next to it. The old Java way of handling dates was like a broken calendar: January was called "month 0", and if your friend wrote on your calendar page, your page changed too. The new Java date tools are like printed tickets. A ticket says "15 March 2024". If you want the date one week later, you do not scratch out the old ticket; you get a brand-new ticket that says "22 March 2024". The old ticket stays the same, so nobody can mess it up. There are different tickets for different jobs: one with only a date (a birthday), one with only a time (school starts at 9:00), one with both, and one that also says which country\'s clock it follows.',
  simplerExplanation:
    'java.time gives you simple, safe objects for dates and times. LocalDate = only a date (2024-03-15). LocalTime = only a time (10:30). LocalDateTime = both. ZonedDateTime = both plus a city\'s time zone. Instant = one exact moment for computers. Period = a gap in days/months/years; Duration = a gap in hours/minutes/seconds. These objects never change; methods like plusDays() give you a new object. Example 1: your birthday is a LocalDate; it is the same date everywhere, no time zone needed. Example 2: a flight departs at 10:30 in Chennai and lands at a time in New York; to compare those you need ZonedDateTime, because the two cities use different clocks.',
  definition:
    'The Date and Time API (package java.time, added in Java 8 through JSR-310) is a set of immutable, thread-safe classes for dates, times, time zones, instants, and amounts of time. The main types are LocalDate, LocalTime, LocalDateTime (no time zone), ZonedDateTime and OffsetDateTime (with zone/offset), Instant (a point on the UTC timeline), Period (date-based amount: years, months, days), Duration (time-based amount: seconds and nanoseconds), ZoneId, Clock, and DateTimeFormatter for parsing and formatting. Months are numbered 1 to 12, and every "modifying" method returns a new object.',
  why: [
    'java.util.Date is mutable: date.setTime(...) changes it in place, so a Date passed to another method or stored in an object can be changed behind your back. LocalDate cannot be changed.',
    'Confusing numbering: in Calendar, months start at 0 (Calendar.MARCH is 2), and the deprecated Date(int year, ...) constructor counts years from 1900. In java.time, March is 3 and 2024 is 2024.',
    'SimpleDateFormat is not thread-safe. Sharing one instance (for example as a static field in a Spring bean) between threads gives wrong dates or exceptions. DateTimeFormatter is immutable and thread-safe, so a single static final instance is fine.',
    'Poor design: java.util.Date is really an instant but its toString() prints the JVM\'s local zone; java.sql.Date extends it but represents a date only. There was no separate type for "date only", "time only" or "an amount of time".',
    'Clear, fluent API: plusDays(), minusMonths(), withDayOfMonth(), isBefore(), ChronoUnit.DAYS.between(), Period.between() replace manual millisecond arithmetic.',
    'Testability: methods like LocalDate.now(clock) accept a Clock, so tests can freeze "today" to a fixed date.',
  ],
  realWorld: {
    title: 'An HR system for an Indian IT company with a US client',
    text: 'An employee\'s date of birth and joining date are LocalDate (no time zone matters). Office start time is a LocalTime (09:30). A leave request is created at a LocalDateTime. The daily stand-up with the New York client is stored as a ZonedDateTime, so 10:30 in Asia/Kolkata can be shown correctly as 01:00 in America/New_York, even after the US changes its clocks for daylight saving. Audit logs store Instant (UTC) so servers in different regions agree on the order of events. Notice period is a Period (P2M), and the time an API call took is a Duration (PT0.25S).',
  },
  internal: [
    'All java.time classes are immutable and final (or effectively so). Fields are final; methods such as plusDays() create and return a new object. This is what makes them thread-safe and safe to use as map keys.',
    'LocalDate stores year, month and day. LocalTime stores hour, minute, second and nanosecond. LocalDateTime simply combines a LocalDate and a LocalTime. None of them know about time zones, so they do not represent a single moment on the timeline.',
    'Instant stores seconds and nanoseconds since the epoch, 1970-01-01T00:00:00Z. It is the machine view of time and is what you should store for "when exactly did this happen".',
    'ZonedDateTime = LocalDateTime + ZoneId + the current ZoneOffset. ZoneId ("Asia/Kolkata") includes daylight-saving rules from the bundled tz database; ZoneOffset ("+05:30") is a fixed offset. OffsetDateTime stores only the offset and is common for databases and REST APIs.',
    'Period is date-based (years, months, days) and Duration is time-based (seconds plus nanos). Adding Period.ofDays(1) to a ZonedDateTime keeps the same wall-clock time across a DST change; adding Duration.ofHours(24) adds exactly 24 hours.',
    'Month arithmetic clamps to the end of the month: 2024-01-31 plusMonths(1) is 2024-02-29, not March 2. Creating an invalid date (LocalDate.of(2023, 2, 29)) throws DateTimeException.',
    'DateTimeFormatter is immutable and thread-safe. Predefined ISO formatters (ISO_LOCAL_DATE, ISO_INSTANT and so on) are used by toString() and parse() when no formatter is given. Patterns are case sensitive: yyyy = year, MM = month, dd = day, HH = 0-23 hour, mm = minute, and YYYY = week-based year (a common bug).',
    'Clock is an abstraction over "now". LocalDate.now() uses Clock.systemDefaultZone(); LocalDate.now(clock) uses whatever clock you pass, and Clock.fixed(instant, zone) always returns the same instant.',
    'Bridges to legacy code: date.toInstant(), Date.from(instant), calendar.toInstant(), java.sql.Date.valueOf(localDate) and sqlDate.toLocalDate().',
  ],
  syntax: {
    code: `// Creating
LocalDate d   = LocalDate.of(2024, 3, 15);            // month is 1-12
LocalTime t   = LocalTime.of(10, 30);
LocalDateTime dt = LocalDateTime.of(d, t);
ZonedDateTime z  = dt.atZone(ZoneId.of("Asia/Kolkata"));
Instant i     = z.toInstant();

// "Changing" (always returns a NEW object)
LocalDate next = d.plusDays(7).minusMonths(1).withDayOfMonth(1);

// Amounts and differences
Period p   = Period.between(start, end);              // P1Y2M3D
Duration du = Duration.between(t1, t2);               // PT8H30M
long days  = ChronoUnit.DAYS.between(start, end);

// Formatting and parsing
DateTimeFormatter f = DateTimeFormatter.ofPattern("dd-MM-yyyy");
String s   = d.format(f);                             // "15-03-2024"
LocalDate x = LocalDate.parse("05-08-1995", f);

// Testable "now"
Clock clock = Clock.fixed(Instant.parse("2025-06-01T00:00:00Z"), ZoneOffset.UTC);
LocalDate today = LocalDate.now(clock);`,
    note: 'Capture the result: d.plusDays(1) on its own does nothing to d. Prefer now(clock) over now() in code you want to test.',
  },
  example: {
    title: 'Old Calendar vs java.time: creating, adjusting, time zones, amounts, formatting and a fixed Clock',
    code: `import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.Calendar;
import java.util.Locale;

public class DateTimeDemo {
    static int age(LocalDate dob, Clock clock) {
        return Period.between(dob, LocalDate.now(clock)).getYears();
    }

    public static void main(String[] args) {
        Calendar cal = Calendar.getInstance();
        cal.set(2024, Calendar.MARCH, 15);
        System.out.println("Calendar month for March: " + cal.get(Calendar.MONTH));

        LocalDate joining = LocalDate.of(2024, 3, 15);
        LocalDate later = joining.plusMonths(1).plusDays(20);
        System.out.println(joining + " -> " + later + ", joining is still " + joining);
        System.out.println(joining.withDayOfMonth(1) + " " + joining.with(TemporalAdjusters.lastDayOfMonth()));
        System.out.println(joining.getDayOfWeek() + ", leap year: " + joining.isLeapYear());

        LocalDateTime meeting = LocalDateTime.of(2024, 3, 15, 10, 30);
        ZonedDateTime chennai = meeting.atZone(ZoneId.of("Asia/Kolkata"));
        ZonedDateTime newYork = chennai.withZoneSameInstant(ZoneId.of("America/New_York"));
        System.out.println(chennai);
        System.out.println(newYork);
        Instant instant = chennai.toInstant();
        System.out.println(instant + " = " + instant.getEpochSecond() + "s since epoch");

        Period p = Period.between(LocalDate.of(2020, 1, 31), LocalDate.of(2024, 3, 15));
        Duration d = Duration.between(LocalTime.of(9, 15), LocalTime.of(17, 45));
        System.out.println(p + " | " + d + " = " + d.toMinutes() + " minutes");
        System.out.println("Days in 2024: " + ChronoUnit.DAYS.between(LocalDate.of(2024, 1, 1), LocalDate.of(2025, 1, 1)));

        DateTimeFormatter in = DateTimeFormatter.ofPattern("dd-MM-yyyy");
        DateTimeFormatter out = DateTimeFormatter.ofPattern("dd MMM yyyy", Locale.ENGLISH);
        LocalDate dob = LocalDate.parse("05-08-1995", in);
        System.out.println(dob + " | " + dob.format(out));

        Clock fixed = Clock.fixed(Instant.parse("2025-06-01T00:00:00Z"), ZoneOffset.UTC);
        System.out.println("Today (fixed clock): " + LocalDate.now(fixed));
        System.out.println("Age: " + age(dob, fixed));
    }
}`,
    output: `Calendar month for March: 2
2024-03-15 -> 2024-05-05, joining is still 2024-03-15
2024-03-01 2024-03-31
FRIDAY, leap year: true
2024-03-15T10:30+05:30[Asia/Kolkata]
2024-03-15T01:00-04:00[America/New_York]
2024-03-15T05:00:00Z = 1710478800s since epoch
P4Y1M15D | PT8H30M = 510 minutes
Days in 2024: 366
1995-08-05 | 05 Aug 1995
Today (fixed clock): 2025-06-01
Age: 29`,
    lineByLine: [
      { lines: '1-6', text: 'java.time.* brings in LocalDate, LocalTime, LocalDateTime, ZonedDateTime, ZoneId, ZoneOffset, Instant, Period, Duration and Clock. Calendar is imported only to show the old problem.' },
      { lines: '9-11', text: 'Age calculation that takes a Clock. In production you pass Clock.systemDefaultZone(); in tests you pass a fixed clock. Period.between(...).getYears() gives completed years.' },
      { lines: '14-16', text: 'The legacy API: Calendar.MARCH is the constant 2, so get(Calendar.MONTH) prints 2 for March. Calendar objects are also mutable (set() changed cal in place).' },
      { lines: '18', text: 'LocalDate.of(2024, 3, 15): month 3 really is March.' },
      { lines: '19', text: 'plusMonths(1) gives 2024-04-15, then plusDays(20) gives 2024-05-05. Each call returns a new object.' },
      { lines: '20', text: 'joining is printed again and is unchanged: java.time objects are immutable.' },
      { lines: '21', text: 'withDayOfMonth(1) replaces the day field; TemporalAdjusters.lastDayOfMonth() finds the 31st.' },
      { lines: '22', text: 'getDayOfWeek() returns the DayOfWeek enum (FRIDAY). 2024 is a leap year.' },
      { lines: '24-25', text: 'A LocalDateTime has no zone. atZone(ZoneId.of("Asia/Kolkata")) attaches the zone, giving a real moment (+05:30).' },
      { lines: '26', text: 'withZoneSameInstant converts the same moment to New York time. On 15 March 2024 New York was already on daylight saving time (-04:00), so 10:30 IST = 01:00 EDT.' },
      { lines: '27-28', text: 'ZonedDateTime.toString() prints the ISO format with offset and zone id.' },
      { lines: '29-30', text: 'toInstant() gives the UTC moment (05:00Z). getEpochSecond() is the number of seconds since 1970-01-01T00:00Z.' },
      { lines: '32', text: 'Period between two dates in years, months and days. 2020-01-31 + 49 months is clamped to 2024-02-29, and 15 more days reach 2024-03-15: P4Y1M15D.' },
      { lines: '33', text: 'Duration between two times: 8 hours 30 minutes, printed in ISO-8601 as PT8H30M.' },
      { lines: '34', text: 'toMinutes() converts the Duration to 510 minutes.' },
      { lines: '35', text: 'ChronoUnit.DAYS.between counts whole days; the end date is exclusive. From 1 Jan 2024 to 1 Jan 2025 is 366 days (leap year).' },
      { lines: '37-38', text: 'Two formatters. They are immutable and thread-safe, so in real code they are usually static final constants. The Locale fixes the month name language ("Aug").' },
      { lines: '39', text: 'parse() turns the text "05-08-1995" into LocalDate 1995-08-05 (day 05, month 08).' },
      { lines: '40', text: 'toString() always uses ISO yyyy-MM-dd; format(out) uses our pattern.' },
      { lines: '42', text: 'Clock.fixed always returns the instant 2025-06-01T00:00Z, so the output never depends on when you run the program.' },
      { lines: '43', text: 'LocalDate.now(fixed) is 2025-06-01.' },
      { lines: '44', text: 'From 1995-08-05 to 2025-06-01 is 29 full years (the 30th birthday is in August).' },
    ],
  },
  execution: [
    'Calendar.getInstance() creates a mutable calendar for the current moment; set(2024, 2, 15) overwrites its fields. get(MONTH) returns 2 because Calendar months are 0-based.',
    'LocalDate.of(2024, 3, 15) creates an immutable date. plusMonths(1) → new object 2024-04-15; plusDays(20) → new object 2024-05-05, stored in later. joining still holds 2024-03-15.',
    'withDayOfMonth(1) → 2024-03-01; with(lastDayOfMonth()) → 2024-03-31. getDayOfWeek() → FRIDAY; isLeapYear() → true.',
    'meeting (10:30, no zone) + Asia/Kolkata → 2024-03-15T10:30+05:30. Converting to America/New_York keeps the same instant: 05:00 UTC minus 4 hours = 01:00 EDT.',
    'toInstant() → 2024-03-15T05:00:00Z, which is 1710478800 seconds after the epoch.',
    'Period.between(2020-01-31, 2024-03-15) → P4Y1M15D. Duration.between(09:15, 17:45) → PT8H30M = 510 minutes.',
    'ChronoUnit.DAYS.between(2024-01-01, 2025-01-01) → 366.',
    'LocalDate.parse("05-08-1995", in) → 1995-08-05. It prints in ISO form, then as "05 Aug 1995" with the English pattern.',
    'Clock.fixed returns the same instant every time. LocalDate.now(fixed) → 2025-06-01, so age(dob, fixed) → Period P29Y9M27D → getYears() = 29.',
  ],
  diagram: {
    title: 'The java.time family and how the types connect',
    ascii: `          HUMAN VIEW (no zone)                        MACHINE VIEW
 ┌───────────┐   ┌───────────┐                   ┌──────────────────────────┐
 │ LocalDate │ + │ LocalTime │ = LocalDateTime   │ Instant                  │
 │ 2024-03-15│   │ 10:30     │   2024-03-15T10:30│ 2024-03-15T05:00:00Z     │
 └───────────┘   └───────────┘        │          │ (seconds since 1970 UTC) │
                                      │ .atZone(ZoneId.of("Asia/Kolkata"))
                                      ▼          └────────────▲─────────────┘
                          ┌──────────────────────────────┐    │ .toInstant()
                          │ ZonedDateTime                │────┘
                          │ 2024-03-15T10:30+05:30       │
                          │ [Asia/Kolkata]               │
                          └──────────────┬───────────────┘
                                         │ .withZoneSameInstant(New_York)
                                         ▼
                          2024-03-15T01:00-04:00[America/New_York]

 AMOUNTS OF TIME                         FORMAT / PARSE
 Period   = years, months, days  P4Y1M15D   LocalDate ──format(f)──▶ "15-03-2024"
 Duration = seconds + nanos      PT8H30M    "05-08-1995" ──parse(text, f)──▶ LocalDate
 ChronoUnit.DAYS.between(a, b) = long

 IMMUTABLE:  d.plusDays(1)  ──▶  NEW object   (d itself never changes)`,
  },
  mistakes: [
    { mistake: 'Calling date.plusDays(1); and expecting date to change.', fix: 'java.time objects are immutable. Assign the result: date = date.plusDays(1);' },
    { mistake: 'Using YYYY or mm in a pattern: ofPattern("dd-mm-YYYY").', fix: 'mm is minutes and YYYY is week-based year (30 Dec 2024 formats as 2025). Use dd-MM-yyyy (or uuuu).' },
    { mistake: 'Using Duration with dates: Duration.between(localDate1, localDate2).', fix: 'Throws UnsupportedTemporalTypeException (LocalDate has no seconds). Use Period.between or ChronoUnit.DAYS.between for dates.' },
    { mistake: 'Storing timestamps of events as LocalDateTime in a multi-region system.', fix: 'LocalDateTime is not a moment. Store Instant or OffsetDateTime (UTC), and convert to the user\'s zone only for display.' },
    { mistake: 'Calling LocalDate.now() or LocalDateTime.now() deep inside business logic.', fix: 'Inject a Clock (a Spring @Bean Clock) and call LocalDate.now(clock), so tests can use Clock.fixed(...).' },
    { mistake: 'Sharing a static SimpleDateFormat across threads in a Spring bean.', fix: 'SimpleDateFormat is not thread-safe. Use a static final DateTimeFormatter, which is immutable and thread-safe.' },
    { mistake: 'Computing age as end.getYear() - dob.getYear().', fix: 'That is wrong before the birthday in the current year. Use Period.between(dob, today).getYears() or ChronoUnit.YEARS.between(dob, today).' },
  ],
  realTimeUsage: [
    'JPA/Hibernate: since JPA 2.2 (Hibernate 5.2+), LocalDate maps to SQL DATE, LocalTime to TIME and LocalDateTime to TIMESTAMP with no converter, e.g. @Column(name = "date_of_joining") private LocalDate dateOfJoining;. Hibernate also supports Instant, OffsetDateTime and ZonedDateTime; many teams set spring.jpa.properties.hibernate.jdbc.time_zone=UTC.',
    'Auditing: Spring Data JPA @CreatedDate / @LastModifiedDate work with LocalDateTime or Instant fields (with @EnableJpaAuditing), and Hibernate\'s @CreationTimestamp / @UpdateTimestamp do the same.',
    'JSON with Jackson in Spring Boot: Boot registers the JavaTimeModule (jackson-datatype-jsr310) and turns off WRITE_DATES_AS_TIMESTAMPS, so a LocalDate is written as "2024-03-15". Use @JsonFormat(pattern = "dd-MM-yyyy") on a DTO field for a custom format. In Jackson 3 (used by Spring Boot 4) java.time support is built into jackson-databind.',
    'Request parameters in Spring MVC: @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from binds ?from=2024-03-15; spring.mvc.format.date=dd-MM-yyyy changes the default.',
    'Testing: declare @Bean Clock clock() { return Clock.systemDefaultZone(); } and inject it into services; tests pass Clock.fixed(...) to check things like "subscription expired" or "age >= 18" deterministically.',
    'Scheduling and SLAs: Duration is used in configuration properties (Spring Boot binds "30s" or "PT30S" to a Duration field), in timeouts (WebClient, RestTemplate builders, Resilience4j), and Instant is used for logs and token expiry (JWT exp claims are epoch seconds).',
  ],
  interview: [
    {
      q: 'What problems with java.util.Date and Calendar does the Java 8 Date and Time API solve?',
      a: 'Date and Calendar are mutable, so shared objects can be changed unexpectedly and are not thread-safe. Calendar months are 0-based and the old Date constructor counted years from 1900. SimpleDateFormat is not thread-safe. There were no separate types for date-only, time-only, zone-aware values or amounts of time, and Date.toString() mixes an instant with the JVM\'s default zone. java.time provides immutable, thread-safe, clearly named types (LocalDate, LocalTime, LocalDateTime, ZonedDateTime, Instant, Period, Duration), 1-based months, a thread-safe DateTimeFormatter and a fluent API.',
      followUps: ['How do you convert between Date and Instant?', 'Is java.sql.Date still needed with JPA 2.2+?'],
    },
    {
      q: 'What is the difference between LocalDateTime, ZonedDateTime, OffsetDateTime and Instant? Which do you store in the database?',
      a: 'LocalDateTime is a date and time with no zone, like a wall clock reading; it is not a unique moment. ZonedDateTime adds a ZoneId with DST rules (Asia/Kolkata). OffsetDateTime adds only a fixed offset (+05:30). Instant is a point on the UTC timeline. For events (created_at, payment time) store an Instant or OffsetDateTime in UTC, ideally in a timestamp-with-time-zone column, and convert to the user\'s zone for display. For values that are naturally local (date of birth, office opening time) use LocalDate or LocalTime.',
      followUps: ['Why is ZonedDateTime rarely used directly as a JPA column?', 'What happens to a LocalDateTime when the server time zone changes?'],
    },
    {
      q: 'What is the difference between Period and Duration? How do you find the number of days between two dates?',
      a: 'Period is a date-based amount in years, months and days (P1Y2M3D) and works with LocalDate. Duration is a time-based amount in seconds and nanoseconds (PT8H30M) and works with times and instants. For the total number of days between two dates use ChronoUnit.DAYS.between(start, end), which is end-exclusive. Note that Period.between(...).getDays() is only the days part (P1M24D gives 24), not the total.',
      followUps: ['What does adding Period.ofDays(1) vs Duration.ofDays(1) to a ZonedDateTime do across a DST change?', 'How do you calculate someone\'s age correctly?'],
    },
    {
      q: 'How do you write unit tests for code that depends on the current date or time?',
      a: 'Do not call now() without arguments in business code. Inject a java.time.Clock (in Spring, a @Bean Clock returning Clock.systemDefaultZone() or systemUTC()) and use LocalDate.now(clock) / Instant.now(clock). In tests, pass Clock.fixed(Instant.parse("2025-06-01T00:00:00Z"), ZoneOffset.UTC), or Clock.offset(...) to move time forward. The result is deterministic and you can test edge cases like leap days, month ends and DST changes.',
      followUps: ['Why not just mock LocalDate.now() with Mockito?', 'What is Clock.offset used for?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `LocalDate d = LocalDate.of(2024, 1, 31);
d.plusDays(1);
System.out.println(d);`,
      options: ['2024-02-01', '2024-01-31', 'Compilation error', '2024-01-32'], answer: 1,
      explanation: 'LocalDate is immutable. plusDays returns a new object that is thrown away here, so d is unchanged.',
      whyWrong: ['That would be printed only if we wrote d = d.plusDays(1).', '', 'Ignoring a return value is legal Java.', 'java.time never creates invalid dates.'],
    },
    {
      difficulty: 'BASIC', question: 'Which class should you use for an employee\'s date of birth?',
      options: ['LocalDate', 'LocalDateTime', 'Instant', 'Duration'], answer: 0,
      explanation: 'A date of birth is a date without time or zone, which is exactly what LocalDate represents.',
      whyWrong: ['', 'There is no meaningful time-of-day for a birth date in HR data.', 'Instant is a precise UTC moment, not a calendar date.', 'Duration is an amount of time, not a date.'],
    },
    {
      difficulty: 'BASIC', question: 'Which month does new GregorianCalendar(2024, 1, 10) represent?',
      options: ['January', 'October', 'February', 'It throws an exception'], answer: 2,
      explanation: 'Calendar months are 0-based, so 1 means February. This confusion is one reason java.time was created (where 2 means February).',
      whyWrong: ['January is 0 in Calendar.', 'The 10 is the day of month.', '', 'All values are valid.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println(LocalDate.of(2024, 1, 31).plusMonths(1));`,
      options: ['2024-03-02', '2024-02-31', 'DateTimeException', '2024-02-29'], answer: 3,
      explanation: 'Month arithmetic clamps to the last valid day of the target month. February 2024 has 29 days.',
      whyWrong: ['java.time does not roll over into March.', 'An invalid date is never produced.', 'plusMonths adjusts instead of throwing.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `LocalDate a = LocalDate.of(2024, 1, 15);
LocalDate b = LocalDate.of(2024, 3, 10);
System.out.println(Period.between(a, b) + " " + ChronoUnit.DAYS.between(a, b));`,
      options: ['P1M24D 55', 'P55D 55', 'P1M24D 24', 'P2M5D 55'], answer: 0,
      explanation: 'Period gives 1 month and 24 days (15 Jan → 15 Feb → 10 Mar). ChronoUnit.DAYS.between counts the total days: 16 + 29 + 10 = 55.',
      whyWrong: ['', 'Period normalises into months and days, not only days.', 'DAYS.between is the total, not the days part of the Period.', 'From 15 Jan, two months would be 15 Mar, which is past 10 Mar.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens?',
      code: `LocalDate d = LocalDate.of(2023, 2, 29);
System.out.println(d);`,
      options: ['Prints 2023-03-01', 'Prints 2023-02-28', 'Throws DateTimeException at runtime', 'Compilation error'], answer: 2,
      explanation: '2023 is not a leap year. LocalDate.of validates its arguments and throws DateTimeException: "Invalid date \'February 29\' as \'2023\' is not a leap year".',
      whyWrong: ['Unlike lenient Calendar, java.time does not roll over.', 'of() does not adjust; only plusMonths-style arithmetic clamps.', '', 'The compiler cannot check date values.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In New York, clocks jumped from 02:00 to 03:00 on 10 March 2024. What is printed first?',
      code: `ZonedDateTime z = ZonedDateTime.of(
    LocalDateTime.of(2024, 3, 10, 1, 30), ZoneId.of("America/New_York"));
System.out.println(z.plusHours(1));
System.out.println(z.plusDays(1));`,
      options: ['2024-03-10T02:30-05:00[America/New_York]', '2024-03-10T03:30-04:00[America/New_York]', '2024-03-10T02:30-04:00[America/New_York]', 'DateTimeException: 02:30 does not exist'], answer: 1,
      explanation: 'plusHours adds one real hour: 01:30 EST + 1 h = 03:30 EDT, because 02:30 did not exist that day. (plusDays(1) keeps the wall-clock time: 2024-03-11T01:30-04:00.)',
      whyWrong: ['02:30 did not exist on that date in New York.', '', '02:30 is in the DST gap, so no such local time exists.', 'ZonedDateTime handles gaps automatically and does not throw.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `System.out.println(
    Duration.between(LocalDate.of(2024, 1, 1), LocalDate.of(2024, 1, 2)));`,
      options: ['Prints PT24H', 'Prints P1D', 'Compilation error', 'Throws UnsupportedTemporalTypeException at runtime'], answer: 3,
      explanation: 'Duration.between accepts any Temporal, so it compiles, but it needs seconds and LocalDate has none: "Unsupported unit: Seconds". Use Period or ChronoUnit.DAYS for dates.',
      whyWrong: ['LocalDate cannot measure seconds.', 'P1D is a Period format; Duration cannot be computed here.', 'The signature takes Temporal, so it compiles.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'A bug report says invoices dated 30 Dec 2024 show the year 2025. What is printed?',
      code: `LocalDate d = LocalDate.of(2024, 12, 30);
System.out.println(d.format(DateTimeFormatter.ofPattern("YYYY-MM-dd", Locale.US))
    + " " + d.format(DateTimeFormatter.ofPattern("yyyy-MM-dd", Locale.US)));`,
      options: ['2024-12-30 2024-12-30', 'Throws IllegalArgumentException for YYYY', '2025-12-30 2024-12-30', '2024-12-30 2025-12-30'], answer: 2,
      explanation: 'YYYY is the week-based year. The week containing 30 Dec 2024 also contains 1 Jan 2025, so it belongs to week-year 2025. yyyy is the calendar year.',
      whyWrong: ['YYYY is not the calendar year.', 'YYYY is a valid pattern letter, which is why the bug is easy to miss.', '', 'yyyy is the normal calendar year: 2024.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the recommended way to make a Spring service that checks "is this subscription expired today?" unit-testable?',
      options: ['Inject a java.time.Clock and call LocalDate.now(clock); tests pass Clock.fixed(...)', 'Call LocalDate.now() and run tests only on a fixed date', 'Use new Date() and a static SimpleDateFormat', 'Change the server\'s time zone in each test'], answer: 0,
      explanation: 'A Clock bean makes "now" a dependency. Production uses the system clock; tests use a fixed or offset clock for deterministic results.',
      whyWrong: ['', 'Tests would pass or fail depending on the day they run.', 'Legacy, mutable, and not thread-safe; it does not help testing.', 'Fragile, affects other tests, and still depends on the real date.'],
    },
  ],
  keyDefinitions: [
    { term: 'LocalDate / LocalTime / LocalDateTime', meaning: 'Date only, time only, and date plus time, all without a time zone.' },
    { term: 'ZonedDateTime', meaning: 'Date-time with a ZoneId (including daylight-saving rules); represents an exact moment.' },
    { term: 'Instant', meaning: 'A point on the UTC timeline, stored as seconds and nanos since 1970-01-01T00:00Z.' },
    { term: 'Period', meaning: 'A date-based amount of time: years, months, days (P1Y2M3D).' },
    { term: 'Duration', meaning: 'A time-based amount of time: seconds and nanoseconds (PT8H30M).' },
    { term: 'DateTimeFormatter', meaning: 'Immutable, thread-safe formatter/parser for java.time types.' },
    { term: 'Clock', meaning: 'Source of the current instant and zone; Clock.fixed makes "now" constant for tests.' },
  ],
  importantNotes: [
    'All java.time classes are immutable and thread-safe; always use the returned object.',
    'Months are 1-12 (or the Month enum); Calendar months are 0-11.',
    'ChronoUnit.X.between(start, end) is end-exclusive and returns a long.',
    'Period.getDays() is only the days component, not the total number of days.',
    'Pattern letters are case sensitive: yyyy vs YYYY, MM vs mm, HH vs hh.',
    'DateTimeFormatter.ofPattern uses the default Locale for month and day names; pass a Locale for predictable output.',
    'LocalDate.now() depends on the system clock and default zone; prefer now(clock) in testable code.',
  ],
  quickRevision: [
    'Date only → LocalDate; time only → LocalTime; both → LocalDateTime; with zone → ZonedDateTime; machine timestamp → Instant.',
    'Period = Y/M/D; Duration = seconds/nanos; total days = ChronoUnit.DAYS.between.',
    'plus/minus/with return NEW objects.',
    'DateTimeFormatter.ofPattern("dd-MM-yyyy") with format() and parse(); thread-safe.',
    'Age = Period.between(dob, LocalDate.now(clock)).getYears().',
    'Spring Boot: LocalDate ↔ SQL DATE in JPA; Jackson writes "2024-03-15"; inject a Clock bean for tests.',
  ],
}
