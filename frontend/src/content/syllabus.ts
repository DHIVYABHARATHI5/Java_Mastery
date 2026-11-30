import type { Level, Module, Topic } from './types'

interface RawModule {
  title: string
  description: string
  level: Level
  icon: string
  topics: string[]
}

const RAW: RawModule[] = [
  {
    title: 'Java Fundamentals', level: 'BEGINNER', icon: 'Coffee',
    description: 'What Java is, how it runs, and the building blocks: variables, types, operators, conditions and loops.',
    topics: ['What is Java?', 'History of Java', 'Features of Java', 'Why Java?', 'Java vs C vs C++', 'JDK, JRE, JVM', 'Java architecture', 'How Java works internally', 'Java compilation and execution', 'Installing JDK', 'Setting up IntelliJ IDEA', 'First Java program', 'Understanding main() method', 'Keywords, identifiers, literals', 'Comments', 'Variables', 'Data types', 'Primitive and non-primitive data types', 'Type casting', 'Operators', 'Conditional statements', 'Loops', 'Break and continue', 'Scanner class', 'Command-line arguments'],
  },
  {
    title: 'Object-Oriented Programming', level: 'BEGINNER', icon: 'Boxes',
    description: 'Classes, objects and the four pillars — encapsulation, inheritance, polymorphism and abstraction.',
    topics: ['What is OOP?', 'Class and Object', 'Methods', 'Constructors', 'Default and parameterized constructors', 'this keyword', 'static keyword', 'Inheritance', 'Types of inheritance', 'super keyword', 'Method overloading', 'Method overriding', 'Polymorphism', 'Compile-time and runtime polymorphism', 'Abstraction', 'Abstract classes', 'Interfaces', 'Encapsulation', 'Access modifiers', 'Association', 'Aggregation', 'Composition', 'IS-A and HAS-A relationships'],
  },
  {
    title: 'Strings and Arrays', level: 'BEGINNER', icon: 'Type',
    description: 'String pool, immutability, StringBuilder, arrays and classic array problems.',
    topics: ['String', 'String pool', 'String immutability', 'String vs StringBuilder vs StringBuffer', 'Important String methods', 'Arrays', 'One-dimensional arrays', 'Two-dimensional arrays', 'Jagged arrays', 'Array sorting', 'Searching algorithms', 'Array-based coding problems'],
  },
  {
    title: 'Java Collections Framework', level: 'INTERMEDIATE', icon: 'Library',
    description: 'List, Set, Queue, Map — and how ArrayList, HashMap and HashSet work inside.',
    topics: ['What is Collections Framework?', 'Collection vs Collections', 'List', 'ArrayList', 'LinkedList', 'Vector', 'Stack', 'Set', 'HashSet', 'LinkedHashSet', 'TreeSet', 'Queue', 'PriorityQueue', 'Deque', 'Map', 'HashMap', 'LinkedHashMap', 'TreeMap', 'Hashtable', 'Comparable', 'Comparator', 'Iterator', 'ListIterator', 'Fail-fast vs fail-safe', 'Internal working of HashMap', 'Internal working of ArrayList', 'Internal working of HashSet', 'Time complexity of collections'],
  },
  {
    title: 'Exception Handling', level: 'INTERMEDIATE', icon: 'ShieldAlert',
    description: 'Checked vs unchecked, try/catch/finally, custom exceptions and try-with-resources.',
    topics: ['What is an exception?', 'Exception hierarchy', 'Error vs Exception', 'Checked exceptions', 'Unchecked exceptions', 'try', 'catch', 'finally', 'throw', 'throws', 'Custom exceptions', 'Multiple catch blocks', 'Try-with-resources', 'Real-time exception handling'],
  },
  {
    title: 'Java 8 Features', level: 'INTERMEDIATE', icon: 'Zap',
    description: 'Lambdas, functional interfaces, Stream API, Optional and the new Date/Time API.',
    topics: ['Lambda expressions', 'Functional interfaces', 'Predicate', 'Function', 'Consumer', 'Supplier', 'Method references', 'Constructor references', 'Stream API', 'filter()', 'map()', 'flatMap()', 'sorted()', 'distinct()', 'limit()', 'skip()', 'reduce()', 'collect()', 'forEach()', 'Optional', 'Default methods', 'Static methods in interfaces', 'Date and Time API', 'Collectors', 'Parallel streams'],
  },
  {
    title: 'Advanced Java', level: 'ADVANCED', icon: 'Cpu',
    description: 'Multithreading, concurrency, JVM memory, garbage collection, generics and reflection.',
    topics: ['Multithreading', 'Thread lifecycle', 'Thread class', 'Runnable interface', 'Callable and Future', 'Synchronization', 'Locks', 'Deadlock', 'Race conditions', 'ExecutorService', 'Thread pools', 'Volatile keyword', 'Atomic classes', 'Java Memory Model', 'Garbage collection', 'JVM memory architecture', 'Stack vs Heap', 'ClassLoader', 'Reflection API', 'Serialization', 'Deserialization', 'Generics', 'Annotations', 'Enum', 'Inner classes', 'Nested classes'],
  },
  {
    title: 'Java 11, 17 and 21', level: 'ADVANCED', icon: 'Rocket',
    description: 'Modern Java: var, records, sealed classes, pattern matching, text blocks, virtual threads.',
    topics: ['Java 11 features', 'Java 17 features', 'Java 21 features', 'var keyword', 'Records', 'Sealed classes', 'Pattern matching', 'Switch expressions', 'Text blocks', 'Virtual threads', 'Modern Java coding practices'],
  },
  {
    title: 'JDBC and Database Connectivity', level: 'INTERMEDIATE', icon: 'Database',
    description: 'Talking to MySQL from Java: connections, statements, transactions and pooling.',
    topics: ['What is JDBC?', 'JDBC architecture', 'JDBC drivers', 'Connection', 'Statement', 'PreparedStatement', 'CallableStatement', 'ResultSet', 'CRUD operations', 'Transaction management', 'Commit and rollback', 'Connection pooling'],
  },
  {
    title: 'SQL for Java Developers', level: 'BEGINNER', icon: 'Table',
    description: 'Tables, keys, queries, joins, grouping, indexes and transactions.',
    topics: ['Database fundamentals', 'Tables and relationships', 'Primary and foreign keys', 'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'Joins', 'GROUP BY', 'HAVING', 'Subqueries', 'Indexes', 'Stored procedures', 'Transactions', 'SQL interview questions'],
  },
  {
    title: 'Servlets and JSP', level: 'INTERMEDIATE', icon: 'Globe',
    description: 'How the web works, HTTP, servlet lifecycle, sessions, cookies and filters.',
    topics: ['Web application fundamentals', 'Client-server architecture', 'HTTP', 'HTTP methods', 'Request and response', 'Servlet lifecycle', 'Servlet architecture', 'JSP', 'JSP lifecycle', 'Session management', 'Cookies', 'Filters', 'Listeners'],
  },
  {
    title: 'Spring Framework', level: 'INTERMEDIATE', icon: 'Leaf',
    description: 'IoC, dependency injection, beans, annotations, AOP and Spring MVC.',
    topics: ['What is Spring?', 'Why Spring?', 'Spring architecture', 'IoC', 'Dependency Injection', 'Bean lifecycle', 'Bean scopes', 'ApplicationContext', 'BeanFactory', 'XML configuration', 'Annotation configuration', 'Component scanning', '@Component', '@Service', '@Repository', '@Controller', '@Autowired', '@Qualifier', '@Primary', 'Spring AOP', 'Spring MVC'],
  },
  {
    title: 'Spring Boot', level: 'ADVANCED', icon: 'Server',
    description: 'Build production REST APIs: JPA, validation, security, JWT, testing — plus a full CRUD project.',
    topics: ['What is Spring Boot?', 'Spring vs Spring Boot', 'Spring Boot architecture', 'Auto-configuration', 'Starter dependencies', 'Embedded servers', 'application.properties', 'application.yml', 'REST APIs', 'Controllers', 'Services', 'Repository', 'DTO', 'Entity', 'Spring Data JPA', 'Hibernate', 'CRUD operations', 'Validation', 'Exception handling', 'Global exception handling', 'Pagination', 'Sorting', 'Spring Security fundamentals', 'JWT authentication', 'Logging', 'Actuator', 'Profiles', 'Unit testing', 'Integration testing'],
  },
  {
    title: 'Microservices', level: 'ADVANCED', icon: 'Network',
    description: 'Service discovery, gateways, Feign, resilience patterns, tracing and Docker.',
    topics: ['Monolithic vs Microservices', 'Microservices architecture', 'Service discovery', 'API Gateway', 'Eureka', 'Feign Client', 'Inter-service communication', 'REST communication', 'Load balancing', 'Circuit breaker', 'Resilience4j', 'Retry', 'Rate limiter', 'Bulkhead', 'Distributed tracing', 'Centralized logging', 'Config Server', 'Docker fundamentals'],
  },
  {
    title: 'Java Coding Interview Preparation', level: 'INTERMEDIATE', icon: 'Code2',
    description: 'Categorised coding programs with logic, dry-runs and complexity analysis.',
    topics: ['Basic Java programs', 'Number programs', 'String programs', 'Array programs', 'List programs', 'Collections programs', 'HashMap programs', 'Java 8 programs', 'Stream API programs', 'OOP coding programs', 'Multithreading programs', 'SQL queries', 'Spring Boot coding questions'],
  },
  {
    title: 'Real-Time Project Scenarios', level: 'ADVANCED', icon: 'Briefcase',
    description: 'How Java is used in real IT companies — architecture, folder structure, DB design, code flow.',
    topics: ['Employee management application', 'Student management application', 'Product management application', 'Order management application', 'Inventory management application', 'REST API development', 'Database integration', 'Exception handling in projects', 'Logging in projects', 'Authentication in projects', 'Microservices-based application'],
  },
  {
    title: 'Technical Interview Preparation', level: 'ADVANCED', icon: 'GraduationCap',
    description: 'Interview-ready answers with follow-ups for 1–5 years of experience.',
    topics: ['Java fundamentals interview', 'OOP interview', 'Collections interview', 'HashMap internals interview', 'Exception handling interview', 'Java 8 interview', 'Multithreading interview', 'JVM interview', 'SQL interview', 'JDBC interview', 'Spring interview', 'Spring Boot interview', 'Hibernate interview', 'Microservices interview', 'REST API interview'],
  },
]

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/@/g, 'at-')
    .replace(/\+/g, 'plus')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const MODULES: Module[] = RAW.map((m, i) => {
  const number = i + 1
  return {
    number,
    slug: `m${number}-${slugify(m.title)}`,
    title: m.title,
    description: m.description,
    level: m.level,
    icon: m.icon,
    topics: m.topics.map((t, j) => ({
      slug: `m${number}-${slugify(t)}`,
      title: t,
      moduleNumber: number,
      position: j + 1,
    })),
  }
})

export const ALL_TOPICS: Topic[] = MODULES.flatMap((m) => m.topics)
export const TOTAL_TOPICS = ALL_TOPICS.length

const bySlug = new Map(ALL_TOPICS.map((t) => [t.slug, t]))
export const getTopic = (slug: string) => bySlug.get(slug)
export const getModule = (n: number) => MODULES[n - 1]

export function neighbours(slug: string): { prev?: Topic; next?: Topic } {
  const i = ALL_TOPICS.findIndex((t) => t.slug === slug)
  return { prev: ALL_TOPICS[i - 1], next: ALL_TOPICS[i + 1] }
}
