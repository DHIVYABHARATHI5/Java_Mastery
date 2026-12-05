import type { Lesson } from '../types'

export const methods: Lesson = {
  slug: 'm2-methods',
  readMinutes: 18,
  kidExplanation:
    'Think of a juice machine at a shop. You put in oranges (input), press the button, and it gives you orange juice (output). You do not need to know how it squeezes. You can use the same machine again and again with new oranges. A method is like that machine: you give it some values, it does a job, and it may give you something back. Every time you need the job done, you just "press the button" by calling the method.',
  simplerExplanation:
    'A method is a named set of steps that you can use again and again. Example 1: your mother says "Make tea." That one word "tea" means: boil water, add tea leaves, add milk and sugar, pour. "makeTea" is the method name and the steps are its body. Example 2: a calculator\'s "+" button. You give two numbers (parameters), it gives back the sum (return value). You do not write the adding logic every time; you just press "+".',
  definition:
    'A method is a named block of code inside a class that performs a task. It can take inputs (parameters), and it can return a value (or void if it returns nothing). A method declaration has optional modifiers, a return type, a name, a parameter list and a body. Instance methods work on an object\'s data; static methods belong to the class. Java passes all arguments by value.',
  why: [
    'Reuse: write the logic once (calculateTax) and call it from many places.',
    'Readability: a well-named method like isEligibleForLoan() explains what the code does without reading every line.',
    'Easier testing and debugging: small methods can be unit-tested one by one.',
    'Encapsulation: methods are the "doors" through which other code safely reads or changes an object\'s private data.',
    'Overloading lets one name (println, add) work for different types of input, keeping APIs simple.',
  ],
  realWorld: {
    title: 'An ATM',
    text: 'An ATM offers a few operations: checkBalance(), withdraw(amount), deposit(amount), changePin(oldPin, newPin). Each is a method: it has a name, takes some inputs, does its work, and may return something (cash, a receipt, a balance). You never touch the bank\'s database directly; you only call these methods.',
  },
  internal: [
    'A method signature is the method name plus its parameter types (for example add(int, int)). The return type and parameter names are not part of the signature.',
    'Every call creates a new stack frame on the calling thread\'s stack. The frame holds the parameters, local variables, an operand stack and the return address. When the method returns, the frame is removed.',
    'Too many nested calls without returning (for example infinite recursion) fill the stack and cause StackOverflowError.',
    'Java is strictly pass-by-value: the value of each argument is copied into the parameter. For primitives, the number is copied, so the caller\'s variable cannot change. For objects, the reference is copied, so the method can change the object\'s contents but cannot make the caller\'s variable point to a different object.',
    'Instance methods receive a hidden first parameter, "this". Static methods have no "this", so they cannot use instance fields or call instance methods directly.',
    'Overloading is resolved by the compiler (static binding) using the argument types, in phases: exact match or widening first, then boxing/unboxing, then varargs. Overriding is resolved by the JVM at runtime (dynamic dispatch).',
    'Bytecode uses different instructions: invokestatic for static methods, invokevirtual for normal instance methods, invokeinterface for interface methods, invokespecial for constructors, private and super calls.',
  ],
  syntax: {
    code: `[modifiers] ReturnType methodName(Type param1, Type param2) {
    // body
    return value;          // required unless ReturnType is void
}

// examples
public int add(int a, int b) { return a + b; }
void greet(String name) { System.out.println("Hi " + name); }
static double square(double x) { return x * x; }
int sum(int... nums) { /* nums is an int[] */ return 0; }

// calling
int r = obj.add(2, 3);      // instance method: via an object
double s = Math.sqrt(16);   // static method: via the class name`,
    note: 'Method names are verbs in camelCase (getName, calculateTotal). A varargs parameter (Type...) must be the last parameter.',
  },
  example: {
    title: 'Instance, static and overloaded methods, plus pass-by-value',
    code: `public class Calculator {
    private int callCount = 0;

    int add(int a, int b) {
        callCount++;
        return a + b;
    }

    double add(double a, double b) {
        callCount++;
        return a + b;
    }

    static int square(int n) {
        return n * n;
    }

    void doubleIt(int value) {
        value = value * 2;
    }

    void printCount() {
        System.out.println("Methods called: " + callCount);
    }

    public static void main(String[] args) {
        Calculator calc = new Calculator();
        int sum = calc.add(5, 7);
        double dsum = calc.add(2.5, 1.5);
        System.out.println("int add: " + sum);
        System.out.println("double add: " + dsum);
        System.out.println("square(6): " + Calculator.square(6));

        int x = 10;
        calc.doubleIt(x);
        System.out.println("x after doubleIt: " + x);
        calc.printCount();
    }
}`,
    output: `int add: 12
double add: 4.0
square(6): 36
x after doubleIt: 10
Methods called: 2`,
    lineByLine: [
      { lines: '2', text: 'A private instance field that counts how many times add() was called on this object.' },
      { lines: '4-7', text: 'Instance method add(int, int): takes two ints, updates callCount, returns their sum.' },
      { lines: '9-12', text: 'Overloaded add(double, double): same name, different parameter types. The compiler picks the right one from the arguments.' },
      { lines: '14-16', text: 'A static method. It belongs to the class, uses no instance data, and is called as Calculator.square(6).' },
      { lines: '18-20', text: 'doubleIt changes only its own copy of value. The caller\'s variable is not affected (pass-by-value).' },
      { lines: '22-24', text: 'A void method: it does a job (prints) and returns nothing.' },
      { lines: '27', text: 'Creates a Calculator object so instance methods can be called on it.' },
      { lines: '28', text: 'Both arguments are int, so add(int, int) is chosen. Returns 12.' },
      { lines: '29', text: 'Both arguments are double, so add(double, double) is chosen. Returns 4.0.' },
      { lines: '30-32', text: 'Prints the results. square is called through the class name.' },
      { lines: '34-36', text: 'x is 10. doubleIt(x) receives a copy (10), doubles the copy to 20 and throws it away. x is still 10.' },
      { lines: '37', text: 'Only the two add() calls incremented callCount, so it prints 2.' },
    ],
  },
  execution: [
    'The JVM calls main(); a stack frame for main is created.',
    'new Calculator() creates the object on the heap with callCount = 0.',
    'calc.add(5, 7): the compiler had already chosen add(int, int). A new frame is pushed with a=5, b=7, this=calc. callCount becomes 1; 12 is returned and the frame is popped.',
    'calc.add(2.5, 1.5): add(double, double) runs; callCount becomes 2; 4.0 is returned.',
    'The two results are printed: "int add: 12" and "double add: 4.0".',
    'Calculator.square(6) runs as a static call (no "this") and returns 36.',
    'calc.doubleIt(x): the value 10 is copied into the parameter value. value becomes 20 inside the frame, then the frame is discarded. x in main is still 10.',
    'calc.printCount() prints "Methods called: 2". main returns and the program ends.',
  ],
  diagram: {
    title: 'Call stack and pass-by-value',
    ascii: `   calc.doubleIt(x)

   STACK (grows upward)
  ┌──────────────────────────────┐
  │ doubleIt frame               │  ← pushed on call
  │   this  → Calculator@1       │
  │   value = 10 → 20 (a copy!)  │
  ├──────────────────────────────┤
  │ main frame                   │
  │   calc  → Calculator@1 ──────┼──▶ HEAP: Calculator@1
  │   x     = 10  (unchanged)    │          callCount = 2
  └──────────────────────────────┘

  When doubleIt returns, its frame is popped and value = 20 is gone.

  Method anatomy:
   public   static   int   square ( int n )  { return n * n; }
   └modifier┘└modifier┘└type┘└─name─┘└params┘   └──── body ────┘
               signature = square(int)`,
  },
  mistakes: [
    { mistake: 'Calling an instance method from static main(): show();', fix: 'Compile error: "non-static method cannot be referenced from a static context". Create an object (new Calculator().show()) or make the method static.' },
    { mistake: 'Overloading by changing only the return type: int sum(int a, int b) and double sum(int a, int b).', fix: 'Compile error: the signature (name + parameter types) is the same. Change the number, type or order of parameters.' },
    { mistake: 'Expecting a method to change the caller\'s primitive variable (swap(a, b) with ints).', fix: 'Java passes copies. Return the new value instead (x = doubleIt(x)), or wrap the data in an object.' },
    { mistake: 'Missing a return on some path of a non-void method (e.g. only returning inside an if).', fix: 'The compiler reports "missing return statement". Make sure every path returns a value or throws an exception.' },
    { mistake: 'Writing very long methods that do many things.', fix: 'Split them into small methods with clear names, each doing one job. This also makes unit testing easier.' },
  ],
  realTimeUsage: [
    'Spring MVC: each endpoint is a method, e.g. @GetMapping("/employees/{id}") public EmployeeDto getById(@PathVariable Long id). Spring calls it for every matching HTTP request.',
    'Spring Data JPA derived query methods: List<Employee> findByDepartmentAndSalaryGreaterThan(String dept, double salary) in a repository interface. Spring parses the method name and generates the query.',
    'Service layer methods annotated with @Transactional define transaction boundaries. Because Spring uses proxies, the annotation only applies when the method is called from outside the bean, not from another method in the same class (self-invocation).',
    'JPA lifecycle callback methods such as @PrePersist void onCreate() { createdAt = Instant.now(); } run automatically before an entity is saved.',
    'Utility classes use static methods: StringUtils.isBlank(s), Objects.requireNonNull(x), Collections.sort(list).',
  ],
  interview: [
    {
      q: 'Is Java pass-by-value or pass-by-reference?',
      a: 'Always pass-by-value. For primitives the value is copied. For objects, the value of the reference is copied, so the method can modify the object (both copies point to it) but reassigning the parameter to a new object has no effect on the caller\'s variable.',
      followUps: ['Can you write a swap(int a, int b) method that swaps the caller\'s variables?', 'What happens if a method sets its object parameter to null?'],
    },
    {
      q: 'What is the difference between method overloading and method overriding?',
      a: 'Overloading: same method name, different parameter lists, usually in the same class; resolved at compile time; return type alone cannot differ. Overriding: a subclass provides a new implementation of an inherited method with the same signature; resolved at runtime; the return type must be the same or a subtype (covariant), and access cannot be more restrictive.',
      followUps: ['Can you overload main()?', 'Can you override a static or private method?', 'Which one gives runtime polymorphism?'],
    },
    {
      q: 'What is the difference between static and instance methods?',
      a: 'An instance method belongs to an object, has access to "this" and the instance fields, and can be overridden. A static method belongs to the class, is called with the class name, has no "this", can only use static members directly, and cannot be overridden (a subclass static method with the same signature hides it).',
      followUps: ['When would you make a method static?', 'Why is main() static?'],
    },
    {
      q: 'How does Java choose between overloaded methods?',
      a: 'The compiler finds candidate methods in three phases: first without boxing or varargs (exact match or widening, e.g. int → long), then allowing boxing/unboxing, and finally allowing varargs. Within a phase, it picks the most specific method. If two are equally specific, the call is ambiguous and does not compile.',
      followUps: ['Which is chosen for f(5) if f(long) and f(Integer) both exist?', 'What happens with f(null) when f(String) and f(Integer) exist?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does the return type void mean?',
      options: ['The method returns 0', 'The method returns null', 'The method does not return any value', 'The method cannot take parameters'], answer: 2,
      explanation: 'void means the method returns nothing. It may still use "return;" to exit early.',
      whyWrong: ['void methods return nothing, not 0.', 'void is not the same as returning null.', '', 'void says nothing about parameters.'],
    },
    {
      difficulty: 'BASIC', question: 'What makes up a method\'s signature in Java?',
      options: ['Name and return type', 'Name and parameter types (in order)', 'Return type and parameter types', 'Access modifier and name'], answer: 1,
      explanation: 'The signature is the method name plus the number, types and order of its parameters.',
      whyWrong: ['The return type is not part of the signature.', '', 'The name is part of the signature; the return type is not.', 'Modifiers are not part of the signature.'],
    },
    {
      difficulty: 'BASIC', question: 'What is printed?',
      code: `static int twice(int n) { return n * 2; }

System.out.println(twice(twice(3)));`,
      options: ['12', '6', '9', '36'], answer: 0,
      explanation: 'The inner call runs first: twice(3) = 6. Then twice(6) = 12.',
      whyWrong: ['', 'That is only the inner call.', 'Doubling is not squaring.', 'That would be 6 x 6, not 6 x 2.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void change(int v) { v = 100; }

int a = 5;
change(a);
System.out.println(a);`,
      options: ['100', '0', 'Compilation error', '5'], answer: 3,
      explanation: 'Java passes a copy of the value. Changing v inside the method does not affect a.',
      whyWrong: ['Only the copy v becomes 100.', 'a was set to 5 and never changed.', 'The code is valid.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is printed?',
      code: `static void rename(StringBuilder sb) {
    sb.append("!");
    sb = new StringBuilder("New");
    sb.append("?");
}

StringBuilder s = new StringBuilder("Hi");
rename(s);
System.out.println(s);`,
      options: ['Hi', 'Hi!', 'New?', 'Hi!New?'], answer: 1,
      explanation: 'The reference is copied. append("!") changes the shared object. Then sb is pointed to a new object, which the caller never sees.',
      whyWrong: ['The first append modifies the same object s points to.', '', 'Reassigning the parameter does not change the caller\'s variable.', 'The second append goes to a different object.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which pair of methods in the same class causes a compilation error?',
      options: ['void print(int a) and void print(String a)', 'int sum(int a, int b) and int sum(int a, int b, int c)', 'int sum(int a, int b) and double sum(int a, int b)', 'void log(String m) and static void log(String m, int level)'], answer: 2,
      explanation: 'They differ only by return type, so they have the same signature: "method sum(int,int) is already defined".',
      whyWrong: ['Different parameter types: valid overloading.', 'Different number of parameters: valid overloading.', '', 'Different parameter lists: valid, even if one is static.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is printed?',
      code: `static void f(long x)    { System.out.print("long"); }
static void f(Integer x) { System.out.print("Integer"); }
static void f(int... x)  { System.out.print("varargs"); }

f(5);`,
      options: ['long', 'Integer', 'varargs', 'Compilation error: ambiguous call'], answer: 0,
      explanation: 'Overload resolution tries widening (int → long) before boxing (int → Integer) and before varargs. So f(long) wins.',
      whyWrong: ['', 'Boxing is only considered if no widening match exists.', 'Varargs is the last resort.', 'The phases make the choice clear, so it is not ambiguous.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What happens?',
      code: `public class T {
    int n = 5;
    void show() { System.out.println(n); }

    public static void main(String[] args) {
        show();
    }
}`,
      options: ['Prints 5', 'Prints 0', 'Runtime exception', 'Compilation error'], answer: 3,
      explanation: 'show() is an instance method. Static main() has no "this", so: "non-static method show() cannot be referenced from a static context".',
      whyWrong: ['It never runs; compilation fails.', 'It never runs; compilation fails.', 'The problem is found by the compiler, not at runtime.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Which statement about parameter passing in Java is correct?',
      options: ['Primitives are passed by value, objects by reference', 'Everything is passed by value; for objects, the reference is copied', 'Everything is passed by reference', 'It depends on whether the parameter is final'], answer: 1,
      explanation: 'Java is always pass-by-value. Object arguments pass a copy of the reference, which is why you can mutate the object but not rebind the caller\'s variable.',
      whyWrong: ['A popular myth. If objects were passed by reference, reassigning the parameter would change the caller\'s variable, and it does not.', '', 'A method can never change which object the caller\'s variable points to.', 'final only stops reassigning the parameter inside the method.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring @Service, methodA() (no annotation) calls this.methodB(), which is annotated @Transactional. A controller calls methodA(). What happens?',
      options: ['methodB runs in a new transaction', 'Spring throws an exception at startup', 'methodB does not get a transaction from that call, because the call does not go through the Spring proxy', 'Both methods become transactional automatically'], answer: 2,
      explanation: 'Spring\'s default proxy-based AOP only intercepts calls that come from outside the bean. A self-invocation (this.methodB()) bypasses the proxy, so @Transactional is not applied.',
      whyWrong: ['The proxy is never involved in this internal call.', 'This is valid code; there is no startup error.', '', 'Annotations do not spread to calling methods.'],
    },
  ],
  keyDefinitions: [
    { term: 'Method', meaning: 'A named block of code in a class that performs a task; can take parameters and return a value.' },
    { term: 'Parameter / Argument', meaning: 'Parameter: the variable in the method declaration. Argument: the actual value passed in the call.' },
    { term: 'Method signature', meaning: 'Method name + parameter types in order. Return type is not included.' },
    { term: 'Overloading', meaning: 'Several methods with the same name but different parameter lists; chosen at compile time.' },
    { term: 'Static method', meaning: 'A method that belongs to the class, called with the class name, with no "this".' },
    { term: 'Varargs', meaning: 'A Type... parameter that accepts zero or more arguments, received as an array.' },
  ],
  importantNotes: [
    'Java is always pass-by-value.',
    'Return type alone cannot distinguish overloaded methods.',
    'Static methods cannot use instance fields or call instance methods directly.',
    'Overload resolution order: widening → boxing → varargs.',
    'Each call gets its own stack frame; deep or infinite recursion → StackOverflowError.',
  ],
  quickRevision: [
    'Method = modifiers + return type + name + (parameters) + { body }.',
    'void = returns nothing; non-void must return on every path.',
    'Instance method → object.method(); static method → ClassName.method().',
    'Overloading = same name, different parameters (compile time). Overriding = same signature in subclass (runtime).',
    'Spring: controller endpoints, repository query methods and @Transactional all work at method level.',
  ],
}
