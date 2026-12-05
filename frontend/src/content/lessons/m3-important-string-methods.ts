import type { Lesson } from '../types'

export const importantStringMethods: Lesson = {
  slug: 'm3-important-string-methods',
  javaVersion: '17+',
  readMinutes: 24,
  kidExplanation:
    'A String is like a train where every carriage holds one letter, and the carriages are numbered starting from 0. String methods are questions and jobs you can give the train driver: "How many carriages?" (length), "Which letter is in carriage 2?" (charAt), "Give me carriages 1 to 3" (substring), "Where is the first A?" (indexOf), "Is there a carriage with M?" (contains). The driver never changes your train. If the job makes a new train, you get a new one back.',
  simplerExplanation:
    'String methods are ready-made tools for text, like the tools in a pencil box: a ruler to measure (length), scissors to cut out a piece (substring), a magnifying glass to find something (indexOf, contains), and a stamp to make CAPITALS (toUpperCase). Second example: a phone\'s contact search. You type "ra" and it finds "Ravi" and "Priya" (contains), ignores capitals (equalsIgnoreCase), and sorts the names (compareTo). Those are String methods at work.',
  definition:
    'java.lang.String provides methods to inspect text (length, charAt, indexOf, contains, startsWith, isEmpty, isBlank), compare text (equals, equalsIgnoreCase, compareTo), extract and transform text (substring, split, trim, strip, replace, toUpperCase, repeat), and create text (String.join, String.format, String.valueOf). Because String is immutable, every transforming method returns a new String. Indexes are 0-based, and ranges are half-open: begin is included, end is excluded.',
  why: [
    'Interview coding rounds are full of String problems: reverse a string, count vowels, check palindromes, find the first non-repeating character. All of them use these methods.',
    'Real applications constantly clean and check input: trim spaces, ignore case, validate non-blank, split CSV lines, build messages.',
    'Knowing the exact behaviour (0-based indexes, exclusive end, regex in split, trim vs strip) prevents off-by-one bugs and surprising output.',
    'Modern methods (Java 11+: isBlank, strip, repeat, lines; Java 15+: text blocks, formatted) make code shorter and clearer.',
  ],
  realWorld: {
    title: 'A sign-up form',
    text: 'A user types "  Priya.K@Mail.com  " as their email. The backend calls strip() to remove the spaces, toLowerCase() to normalise it, contains("@") or a regex to check its shape, and isBlank() to reject empty input. The name "priya kumar" is split(" ") into first and last names, and the welcome message is built with String.format("Welcome, %s!", name).',
  },
  internal: [
    'Indexes start at 0 and end at length() - 1. Using an index outside that range throws StringIndexOutOfBoundsException (a subclass of IndexOutOfBoundsException).',
    'substring(begin, end) includes begin and excludes end, so its length is end - begin. Since Java 7u6 substring copies the characters into a new String (older versions shared the original array, which could leak memory).',
    'split(regex) takes a regular expression, not plain text. "." means "any character" and "|" means "or", so escape them: split("\\\\.") or split(Pattern.quote(".")). Trailing empty strings are removed unless you pass a negative limit: split(",", -1).',
    'replace(CharSequence, CharSequence) replaces every occurrence of plain text. replaceAll and replaceFirst take a regex.',
    'compareTo compares character by character using the Unicode value of each char. It returns the difference of the first mismatching chars, or the difference in lengths if one String is a prefix of the other. Only the sign (negative/zero/positive) is part of the contract.',
    'trim() removes characters with code <= U+0020 (space and ASCII control characters) from both ends. strip() (Java 11) removes all Unicode whitespace as defined by Character.isWhitespace, such as the em space U+2003. Note that Character.isWhitespace excludes the no-break space U+00A0, so strip() keeps it too.',
    'isEmpty() is true only when length() == 0. isBlank() (Java 11) is true when the String is empty or contains only whitespace.',
    'chars() returns an IntStream of char values. That is why you compare with \'a\' (promoted to int) and need (char) c to turn values back into characters.',
    'If a method would not change anything (e.g. toUpperCase on "ABC" or replace with nothing to replace), the JDK may return the same object. This is an implementation detail; never rely on == to detect it.',
  ],
  syntax: {
    code: `s.length()                  s.charAt(i)              s.isEmpty() / s.isBlank()
s.substring(begin)          s.substring(begin, end)  // end excluded
s.indexOf("x")              s.lastIndexOf('x')       s.indexOf("x", fromIndex)
s.contains("x")             s.startsWith("x")        s.endsWith("x")
s.equals(t)                 s.equalsIgnoreCase(t)    s.compareTo(t) / compareToIgnoreCase
s.split(",")                s.split(",", -1)         // keep trailing empty strings
s.trim()  s.strip()  s.stripLeading()  s.stripTrailing()
s.replace("a", "b")         s.replaceAll("[0-9]", "#")
s.toUpperCase()             s.toLowerCase()
String.join("-", a, b, c)   String.join(",", list)
"ab".repeat(3)              s.chars()                s.lines()
String.format("%s is %d", name, age)    "%s is %d".formatted(name, age)   // Java 15+
String.valueOf(42)          s.toCharArray()`,
    note: 'All transforming methods return a NEW String. Assign the result.',
  },
  example: {
    title: 'A tour of the most-used String methods',
    code: `import java.util.Arrays;

public class StringMethodsDemo {
    public static void main(String[] args) {
        String s = "  Java Mastery  ";
        String t = s.strip();

        System.out.println("[" + t + "] length=" + t.length());
        System.out.println(t.charAt(0) + " " + t.charAt(t.length() - 1));
        System.out.println(t.substring(5) + " | " + t.substring(0, 4));
        System.out.println(t.indexOf('a') + " " + t.lastIndexOf('a') + " " + t.indexOf("xyz"));
        System.out.println(t.contains("Mast") + " " + t.startsWith("Ja") + " " + t.endsWith("ry"));
        System.out.println("JAVA".equalsIgnoreCase("java"));
        System.out.println("apple".compareTo("banana") + " " + "b".compareTo("a") + " " + "Java".compareTo("Java"));
        System.out.println(Arrays.toString("a,b,,c,,".split(",")));
        System.out.println(t.replace('a', '@') + " | " + t.toLowerCase());
        System.out.println("".isEmpty() + " " + "   ".isEmpty() + " " + "   ".isBlank());
        System.out.println(String.join("-", "2025", "01", "31"));
        System.out.println("ab".repeat(3));
        System.out.println(t.chars().filter(c -> c == 'a').count());
        System.out.println(String.format("%-6s|%8.2f|%03d", "Asha", 1234.5, 7));
        String json = """
            {"name": "Asha"}
            """;
        System.out.print(json);
    }
}`,
    output: `[Java Mastery] length=12
J y
Mastery | Java
1 6 -1
true true true
true
-1 1 0
[a, b, , c]
J@v@ M@stery | java mastery
true false true
2025-01-31
ababab
3
Asha  | 1234.50|007
{"name": "Asha"}`,
    lineByLine: [
      { lines: '5-6', text: 'strip() removes the leading and trailing spaces and returns a new String "Java Mastery". s itself still has its spaces.' },
      { lines: '8', text: 'length() counts characters: "Java Mastery" has 12 (the space counts).' },
      { lines: '9', text: 'charAt(0) is the first char; charAt(length() - 1) is the last. Adding a char to " " makes it String concatenation.' },
      { lines: '10', text: 'substring(5) goes from index 5 to the end: "Mastery". substring(0, 4) takes indexes 0,1,2,3 (end 4 is excluded): "Java".' },
      { lines: '11', text: 'indexOf finds the first \'a\' at index 1, lastIndexOf finds the last \'a\' (in "Mastery") at index 6, and a missing value returns -1.' },
      { lines: '12', text: 'contains, startsWith and endsWith all return booleans and are case-sensitive.' },
      { lines: '13', text: 'equalsIgnoreCase compares content without caring about upper/lower case.' },
      { lines: '14', text: 'compareTo: negative if the first String comes earlier in dictionary (Unicode) order, positive if later, 0 if equal. \'a\' - \'b\' = -1.' },
      { lines: '15', text: 'split keeps the empty string between the two commas in the middle but drops the trailing empty strings: [a, b, , c] (4 elements).' },
      { lines: '16', text: 'replace(char, char) changes every \'a\' (lowercase only; \'M\' and \'J\' are untouched). toLowerCase returns a new lower-case String.' },
      { lines: '17', text: 'isEmpty is true only for "". A String of spaces is not empty, but it is blank.' },
      { lines: '18', text: 'String.join puts the separator between the elements: "2025-01-31".' },
      { lines: '19', text: 'repeat(3) (Java 11) repeats the text 3 times.' },
      { lines: '20', text: 'chars() gives an IntStream of the characters; we count the ones equal to \'a\': 3.' },
      { lines: '21', text: 'format: %-6s = String left-aligned in 6 columns, %8.2f = number in 8 columns with 2 decimals, %03d = integer padded with zeros to 3 digits.' },
      { lines: '22-25', text: 'A text block (Java 15): multi-line text between triple quotes, no need to escape the double quotes. Common indentation is removed, and the closing """ on its own line adds a final newline, so print (not println) is used.' },
    ],
  },
  execution: [
    's refers to "  Java Mastery  " (16 chars). strip() creates t = "Java Mastery" (12 chars).',
    'Lines 8-12 only read t; they create small Strings just for printing.',
    'Line 14 computes \'a\' - \'b\' = -1, \'b\' - \'a\' = 1, and 0 for equal Strings.',
    'Line 15 splits on the regex "," into ["a", "b", "", "c", "", ""] and removes trailing empty strings, leaving 4 elements.',
    'Line 16 creates two new Strings; t is still "Java Mastery" afterwards.',
    'Line 20 streams 12 chars and counts 3 matches (J-a-v-a has two, M-a-stery has one).',
    'Line 21 formats three values into one line using the format specifiers.',
    'Lines 22-25: the compiler strips the incidental indentation from the text block; it equals "{\\"name\\": \\"Asha\\"}\\n".',
  ],
  diagram: {
    title: 'Indexes, substring and indexOf on "Java Mastery"',
    ascii: `   index:   0   1   2   3   4   5   6   7   8   9  10  11
          ┌───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┬───┐
   chars: │ J │ a │ v │ a │   │ M │ a │ s │ t │ e │ r │ y │
          └───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┴───┘
            ▲                       ▲                   ▲
         charAt(0)            lastIndexOf('a')=6   charAt(length()-1)

   substring(0, 4)  →  [0 .. 4)  →  "Java"      (index 4 NOT included)
   substring(5)     →  [5 .. 12) →  "Mastery"
   indexOf('a')     →  1          indexOf("xyz") → -1
   length()         →  12         charAt(12)     → StringIndexOutOfBoundsException

   "a,b,,c,,".split(",")  →  [ "a", "b", "", "c" ]   (trailing "" removed)
   "a,b,,c,,".split(",", -1) → [ "a", "b", "", "c", "", "" ]`,
  },
  mistakes: [
    { mistake: 'Thinking substring(1, 3) returns 3 characters.', fix: 'The end index is excluded. It returns end - begin = 2 characters (indexes 1 and 2).' },
    { mistake: 'Splitting on "." or "|" directly: "a.b.c".split(".").', fix: 'split takes a regex; "." matches every character, so the result is an empty array. Use split("\\\\.") or split(Pattern.quote(".")).' },
    { mistake: 'Using trim() for input that may contain Unicode spaces (copy-pasted from Word or web pages).', fix: 'Use strip() (Java 11+), which understands Unicode whitespace.' },
    { mistake: 'Validating input with isEmpty(): "   " passes as a valid name.', fix: 'Use isBlank() (Java 11+) or Spring\'s StringUtils.hasText(), or @NotBlank in DTOs.' },
    { mistake: 'Ignoring the result: name.toUpperCase(); then using name.', fix: 'Strings are immutable. Write name = name.toUpperCase();' },
    { mistake: 'Using compareTo to check equality and expecting true/false.', fix: 'compareTo returns an int. Use equals for equality, compareTo for ordering (sorting).' },
    { mistake: 'Calling toUpperCase()/toLowerCase() without a Locale on identifiers and keys.', fix: 'Case rules depend on the default locale (in Turkish, "i".toUpperCase() is "İ"). Use toUpperCase(Locale.ROOT) for keys, codes and protocol text.' },
  ],
  realTimeUsage: [
    'Spring\'s org.springframework.util.StringUtils.hasText(), commaDelimitedListToStringArray() and Apache Commons Lang StringUtils.isBlank() are used everywhere for null-safe checks on top of these methods.',
    'Parsing a "Bearer <token>" Authorization header in a Spring Security filter: header.startsWith("Bearer ") and header.substring(7).',
    'Reading CSV uploads in batch jobs (Spring Batch) with line.split(",", -1) so empty trailing columns are kept.',
    'Normalising emails and usernames before saving: email.strip().toLowerCase(Locale.ROOT).',
    'Building error messages and log lines with String.format or "Order %s failed".formatted(id); building comma lists with String.join(",", ids) for IN-clauses or headers.',
    'Text blocks for embedding JSON in tests (MockMvc request bodies) and multi-line SQL in @Query annotations.',
  ],
  interview: [
    {
      q: 'What is the difference between trim() and strip()?',
      a: 'trim() (since Java 1.0) removes leading and trailing characters whose code is <= U+0020, i.e. the ASCII space and control characters. strip() (Java 11) removes leading and trailing whitespace as defined by Character.isWhitespace, which includes Unicode spaces like the em space U+2003. stripLeading() and stripTrailing() work on one side only. For modern code processing user input, strip() is the better choice.',
      followUps: ['What is the difference between isEmpty() and isBlank()?', 'Does strip() remove a non-breaking space (U+00A0)?'],
    },
    {
      q: 'How does compareTo work for Strings?',
      a: 'It compares lexicographically, char by char, using Unicode values. At the first position where the chars differ it returns the difference of those two chars. If one String is a prefix of the other, it returns the difference of their lengths. So "apple".compareTo("banana") is negative, "b".compareTo("a") is positive and equal Strings give 0. Upper-case letters have smaller codes than lower-case, so "Apple".compareTo("apple") is -32. Use compareToIgnoreCase or a Collator for human-friendly sorting.',
      followUps: ['Why is it used by Collections.sort on a List<String>?', 'How would you sort Strings by length, then alphabetically?'],
    },
    {
      q: 'Why does "a.b.c".split(".") return an empty array?',
      a: 'split takes a regular expression. "." matches any character, so every character is a separator, producing only empty strings, and split removes trailing empty strings, leaving an array of length 0. Escape the dot: split("\\\\.") or split(Pattern.quote(".")). The same applies to |, *, +, ?, $, ^ and brackets.',
      followUps: ['What does the limit argument of split do?', 'What is the difference between replace and replaceAll?'],
    },
    {
      q: 'How would you reverse a String and count character frequencies?',
      a: 'String has no reverse method, so use new StringBuilder(s).reverse().toString(), or loop from length() - 1 down to 0 with charAt. For frequencies, loop over toCharArray() and use a Map<Character, Integer> with map.merge(c, 1, Integer::sum), or with streams: s.chars().mapToObj(c -> (char) c).collect(Collectors.groupingBy(Function.identity(), Collectors.counting())). For only lowercase English letters an int[26] array indexed by c - \'a\' is fastest.',
      followUps: ['How do you check if a String is a palindrome?', 'Find the first non-repeating character.'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does "Hello".length() return?',
      options: ['4', '5', '6', 'Compilation error: length is a field'], answer: 1,
      explanation: 'There are 5 characters: H, e, l, l, o.',
      whyWrong: ['The last index is 4, but the length is 5.', '', 'There is no hidden terminator character in Java Strings.', 'For Strings length() is a method; the field length is for arrays.'],
    },
    {
      difficulty: 'BASIC', question: 'What does "Hello".substring(1, 3) return?',
      options: ['"el"', '"ell"', '"Hel"', '"llo"'], answer: 0,
      explanation: 'Indexes 1 and 2 are included; index 3 is excluded: "el".',
      whyWrong: ['', 'That would need substring(1, 4).', 'Index 0 is not included.', 'That is substring(2).'],
    },
    {
      difficulty: 'BASIC', question: 'What happens?',
      code: `System.out.println("Java".charAt(4));`,
      options: ['Prints a', 'Prints a space', 'Prints null', 'Throws StringIndexOutOfBoundsException'], answer: 3,
      explanation: 'Valid indexes for "Java" are 0 to 3. Index 4 is out of range.',
      whyWrong: ['The last \'a\' is at index 3.', 'There is no extra character at the end.', 'charAt returns a char, which can never be null.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println("a,b,,c,,".split(",").length);`,
      options: ['6', '5', '4', '3'], answer: 2,
      explanation: 'The raw split gives a, b, "", c, "", "". Trailing empty strings are removed, leaving 4 elements (the middle empty string stays).',
      whyWrong: ['That is what split(",", -1) returns.', 'Both trailing empty strings are removed, not just one.', '', 'The empty string between b and c is not trailing, so it is kept.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `System.out.println("Hello".replace("l", "L"));`,
      options: ['HeLlo', 'HeLLo', 'Hello', 'Compilation error'], answer: 1,
      explanation: 'replace replaces every occurrence, not just the first.',
      whyWrong: ['Only replaceFirst replaces just the first match.', '', 'The returned new String is printed directly, so the change is visible.', 'replace(CharSequence, CharSequence) exists.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `String s = " ";
System.out.println(s.isEmpty() + " " + s.isBlank());`,
      options: ['true true', 'false false', 'true false', 'false true'], answer: 3,
      explanation: 'The String has one character, so it is not empty. It contains only whitespace, so it is blank.',
      whyWrong: ['isEmpty only checks length() == 0.', 'isBlank treats whitespace-only Strings as blank.', 'It is the other way round.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println("Apple".compareTo("apple"));`,
      options: ['0', '32', '-32', '-1'], answer: 2,
      explanation: 'The first chars differ: \'A\' (65) - \'a\' (97) = -32. compareTo is case-sensitive.',
      whyWrong: ['Only compareToIgnoreCase would return 0.', 'The sign is wrong: \'A\' has the smaller code.', '', 'compareTo returns the actual char difference here, not just -1.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `System.out.println("a.b.c".split(".").length);`,
      options: ['3', '1', '5', '0'], answer: 3,
      explanation: '"." is a regex matching any character. Every character is a separator, all resulting strings are empty, and trailing empty strings are removed, so the array is empty.',
      whyWrong: ['That needs split("\\\\.").', 'Nothing remains, not even the original String.', 'There are 5 characters, but they are all consumed as separators.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'U+2003 is the Unicode "em space". What is printed?',
      code: `String s = "\\u2003Hi";
System.out.println(s.trim().length() + " " + s.strip().length());`,
      options: ['2 2', '3 3', '3 2', '2 3'], answer: 2,
      explanation: 'trim() removes only characters <= U+0020, so the em space stays (length 3). strip() removes Unicode whitespace, so only "Hi" remains (length 2).',
      whyWrong: ['trim() does not know Unicode spaces.', 'strip() does remove the em space.', '', 'strip() removes more than trim(), never less.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which check correctly rejects a username that is null, empty, or only spaces (Java 11+)?',
      options: ['username != null && !username.isBlank()', '!username.isEmpty()', 'username != ""', 'username.length() > 0'], answer: 0,
      explanation: 'The null check comes first (short-circuit &&), then isBlank rejects "" and whitespace-only values. In Spring code StringUtils.hasText(username) does the same.',
      whyWrong: ['', 'Throws NullPointerException for null and accepts "   ".', 'Compares references, not content, and accepts "   ".', 'Throws NullPointerException for null and accepts "   ".'],
    },
  ],
  keyDefinitions: [
    { term: 'Index', meaning: 'Position of a character, starting at 0 and ending at length() - 1.' },
    { term: 'Half-open range', meaning: 'substring(begin, end): begin included, end excluded.' },
    { term: 'Lexicographic order', meaning: 'Dictionary-like ordering by Unicode values, used by compareTo.' },
    { term: 'Regex', meaning: 'Regular expression pattern; used by split, replaceAll, matches.' },
    { term: 'Whitespace (strip)', meaning: 'Characters for which Character.isWhitespace is true, including Unicode spaces.' },
    { term: 'Text block', meaning: 'Java 15+ multi-line String literal between """ delimiters.' },
  ],
  importantNotes: [
    'Indexes are 0-based; the end index in substring is exclusive.',
    'indexOf returns -1 when not found.',
    'split, replaceAll, replaceFirst and matches take regexes; replace and contains take plain text.',
    'split drops trailing empty strings unless you pass a negative limit.',
    'trim → ASCII (<= U+0020); strip → Unicode whitespace. isEmpty → length 0; isBlank → empty or whitespace only.',
    'Java 11 added isBlank, strip, repeat, lines; Java 15 added text blocks and formatted().',
    'Use toUpperCase(Locale.ROOT) / toLowerCase(Locale.ROOT) for keys and codes.',
  ],
  quickRevision: [
    'length() method for String, length field for arrays.',
    '"Hello".substring(1, 3) → "el"; charAt(length()) → exception.',
    '"a.b".split("\\\\.") for dots; split(",", -1) to keep trailing blanks.',
    'compareTo → int (sign matters); equals → boolean.',
    'Validation: s != null && !s.isBlank() (or StringUtils.hasText).',
    'Reverse → new StringBuilder(s).reverse().toString().',
  ],
}
