import type { Lesson } from '../types'

export const jsp: Lesson = {
  slug: 'm11-jsp',
  javaVersion: 'Jakarta EE 10/11 (Pages 3.1/4.0)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a birthday card shop. Every card has the same printed picture and the same words, "Happy Birthday, ____!", with a blank space for the name. The shopkeeper fills in the blank with your name before handing it over. A JSP page is that card: most of it is fixed HTML (the printed picture), and a few blanks like ${user.name} are filled in fresh for every visitor by the server.',
  simplerExplanation:
    'A JSP is a web page with blanks in it. The server fills the blanks, then sends the finished page to the browser. Another example: a school report card template. The layout, school logo and subject names never change, but the student name and marks are written in for each child. The template is the JSP, the student data is the "model" a servlet gives it, and the printed report card is the HTML the browser receives.',
  definition:
    'JSP (JavaServer Pages, renamed Jakarta Server Pages in Jakarta EE) is a server-side view technology: a text file (usually HTML) mixed with JSP elements such as directives (<%@ %>), scripting elements (<% %>, <%= %>, <%! %>), Expression Language (${...}) and tag libraries like JSTL (<c:forEach>). The container turns each .jsp file into a servlet the first time it is needed, so a JSP is really a servlet written "inside out": HTML with Java in it instead of Java with HTML in it.',
  why: [
    'Writing HTML from a servlet with out.println("<tr><td>" + name + "</td></tr>") is unreadable and painful to change. JSP lets you write normal HTML and only mark the dynamic parts.',
    'It separates roles: a Java developer writes the servlet (controller) that loads data, and the page author edits the JSP (view) without touching Java code.',
    'Expression Language and JSTL replace raw Java in pages with short, safe expressions (${order.total}) and tags (<c:if>, <c:forEach>).',
    'Huge numbers of existing enterprise applications (Struts, older Spring MVC, banking and insurance portals) still use JSP, so interviewers expect you to read and explain it.',
    'Understanding JSP explains how modern template engines (Thymeleaf, FreeMarker) and the MVC pattern in Spring work.',
  ],
  realWorld: {
    title: 'An online bank statement page',
    text: 'When you open "My Transactions", a servlet (or Spring controller) checks who you are, loads your last 20 transactions from the database, puts them in the request as an attribute called "txns", and forwards to statement.jsp. The JSP is mostly HTML: a header, a table and a footer. Inside the table, <c:forEach items="${txns}" var="t"> repeats one row per transaction and <c:out value="${t.description}"/> prints each description safely escaped. The page never talks to the database; it only displays what the controller gave it.',
  },
  internal: [
    'A .jsp file is NOT interpreted line by line. On first use, the container\'s JSP engine (Jasper, in Tomcat) translates it into a Java servlet source file, compiles it to a .class and loads it like any other servlet. The next lesson covers this lifecycle in detail.',
    'Template text (plain HTML) becomes out.write("...") calls. A scriptlet <% code %> is copied as-is into the _jspService() method. An expression <%= expr %> becomes out.print(expr). A declaration <%! ... %> becomes a field or method of the generated class.',
    'Directives are instructions to the translator, not output: <%@ page contentType="text/html;charset=UTF-8" import="java.util.*" session="false" %> configures the generated class, <%@ include file="header.jspf" %> pastes another file in at translation time, and <%@ taglib prefix="c" uri="jakarta.tags.core" %> makes a tag library available.',
    'Expression Language (EL) is a separate, small language evaluated by an EL engine (jakarta.el). ${user.name} means: find an attribute called "user" by searching page, request, session and application scope in that order, then call getName() on it. A missing attribute or a null property prints as an empty string, not "null" and not an exception.',
    'EL implicit objects give access to request data without Java: param and paramValues (request parameters), header, cookie, initParam, pageScope, requestScope, sessionScope, applicationScope, and pageContext.',
    'JSTL (Jakarta Standard Tag Library) tags are Java classes behind XML-like tags. <c:forEach> loops over a collection, <c:if test="${...}"> is a simple if, <c:choose>/<c:when>/<c:otherwise> is if/else, and <c:out value="${x}"/> prints a value with HTML escaping turned on by default (escapeXml="true"). In Jakarta EE 10 the recommended taglib URI is jakarta.tags.core; older pages use http://java.sun.com/jsp/jstl/core.',
    'Model 2 (MVC): the browser never requests the JSP directly. A servlet controller handles the request, calls services, stores results with request.setAttribute("user", user), then calls request.getRequestDispatcher("/WEB-INF/views/profile.jsp").forward(req, resp). JSPs under WEB-INF cannot be opened directly from a browser, which forces every request through the controller.',
    'Namespaces: in Java EE 8 and older the API packages were javax.servlet.jsp.*. After Oracle handed Java EE to the Eclipse Foundation in 2017-2019 it became Jakarta EE, and from Jakarta EE 9 (Servlet 5, Pages 3.0) all packages moved to jakarta.servlet.jsp.*. Tomcat 10+ requires the jakarta names.',
  ],
  syntax: {
    code: `<%-- WEB-INF/views/cart.jsp  (a JSP comment: never sent to the browser) --%>
<%@ page contentType="text/html;charset=UTF-8" import="java.util.List" %>
<%@ taglib prefix="c" uri="jakarta.tags.core" %>
<%@ include file="/WEB-INF/views/header.jspf" %>

<h1>Hello, <c:out value="\${user.name}"/></h1>

<%-- EL: implicit objects and operators --%>
<p>City from URL: \${param.city}</p>
<p>Items in cart: \${cart.items.size()}</p>
<p>Total: \${cart.price * cart.qty}</p>
<p>\${empty cart.coupon ? 'No coupon applied' : cart.coupon}</p>
<p>Logged in since: \${sessionScope.loginTime}</p>

<%-- JSTL: if, loop, safe output --%>
<c:if test="\${user.admin}">
  <a href="/admin">Admin panel</a>
</c:if>
<ul>
  <c:forEach items="\${cart.items}" var="item" varStatus="s">
    <li>\${s.count}. <c:out value="\${item.name}"/></li>
  </c:forEach>
</ul>

<%-- OLD STYLE: scripting elements (avoid in new code) --%>
<%! private int pageHits = 0; %>          <%-- declaration -> field of the servlet --%>
<% pageHits++;                             // scriptlet -> code inside _jspService()
   List<String> tips = List.of("Free delivery over 500"); %>
<p>Tip: <%= tips.get(0) %></p>             <%-- expression -> out.print(...) --%>

// ---------- The controller that feeds this view (Model 2) ----------
@WebServlet("/cart")
public class CartController extends HttpServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws ServletException, IOException {
        req.setAttribute("user", userService.current(req));
        req.setAttribute("cart", cartService.load(req));
        req.getRequestDispatcher("/WEB-INF/views/cart.jsp").forward(req, resp);
    }
}`,
    note: 'This .jsp source needs Jasper (tomcat-embed-jasper or a full Tomcat) to run. It is shown for reading, not executed here. Prefer EL + JSTL; keep scriptlets out of new pages. In Spring MVC the controller returns a view name like "cart" and an InternalResourceViewResolver maps it to /WEB-INF/views/cart.jsp.',
  },
  example: {
    title: 'Evaluating real JSP Expression Language with jakarta.el.ELProcessor',
    code: `import jakarta.el.ELProcessor;
import java.util.List;
import java.util.Map;

public class Main {
    public static class User {
        private final String name;
        private final boolean admin;
        public User(String name, boolean admin) { this.name = name; this.admin = admin; }
        public String getName() { return name; }
        public boolean isAdmin() { return admin; }
    }

    public static void main(String[] args) {
        ELProcessor el = new ELProcessor();   // the EL engine a JSP page uses

        // what a servlet would put into request scope before forwarding
        el.defineBean("user", new User("Asha", true));
        el.defineBean("items", List.of("Pen", "Notebook", "Bag"));
        el.defineBean("price", 120);
        el.defineBean("qty", 3);
        el.defineBean("param", Map.of("city", "Chennai"));
        el.defineBean("coupon", "");

        String[] exprs = {
            "user.name",
            "user.admin ? 'Admin' : 'Guest'",
            "items.size()",
            "items[0]",
            "price * qty",
            "price * qty > 300",
            "10 / 4",
            "user.name += '!'",
            "empty coupon",
            "param.city",
            "param['country']",
            "'Hello, '.concat(user.name)",
        };
        for (String e : exprs) {
            String value = el.getValue(e, String.class);  // JSP coerces to text
            System.out.println("\${" + e + "} -> [" + value + "]");
        }
    }
}`,
    output: `\${user.name} -> [Asha]
\${user.admin ? 'Admin' : 'Guest'} -> [Admin]
\${items.size()} -> [3]
\${items[0]} -> [Pen]
\${price * qty} -> [360]
\${price * qty > 300} -> [true]
\${10 / 4} -> [2.5]
\${user.name += '!'} -> [Asha!]
\${empty coupon} -> [true]
\${param.city} -> [Chennai]
\${param['country']} -> []
\${'Hello, '.concat(user.name)} -> [Hello, Asha]`,
    lineByLine: [
      { lines: '1', text: 'ELProcessor comes from the jakarta.el API. Tomcat ships it in tomcat-embed-el (org.apache.tomcat.embed:tomcat-embed-el). This is the same EL implementation Jasper uses to evaluate ${...} inside JSP pages, so the results here are exactly what a JSP would print. Compile and run with that jar on the classpath.' },
      { lines: '6-12', text: 'A plain JavaBean. EL does not read fields directly: ${user.name} calls getName(), and ${user.admin} calls isAdmin() (the "is" prefix is used for boolean getters).' },
      { lines: '15', text: 'Creates a standalone EL engine. Inside a JSP the container creates one per page request through PageContext; we create it by hand because Jasper (the JSP compiler) is not part of this example.' },
      { lines: '17-23', text: 'defineBean plays the role of request.setAttribute(...) in a servlet controller. In a real JSP, "param" is a built-in implicit object holding request parameters; here a Map stands in for it. "coupon" is an empty string, which EL treats as empty.' },
      { lines: '25-38', text: 'The expressions, written exactly as they would appear between ${ and } in a .jsp file: property access, a ternary, a method call, list indexing, arithmetic, a comparison, division, string concatenation with +=, the empty operator, and map lookups with dot and bracket syntax.' },
      { lines: '39-42', text: 'getValue(e, String.class) evaluates and converts the result to text, the same way JSP converts ${...} in template text. Note the brackets in the output: param[\'country\'] is null, and EL coerces null to an empty string, so the page shows nothing instead of "null".' },
    ],
  },
  execution: [
    'The JVM starts main() and creates an ELProcessor, which sets up the standard EL resolvers (beans, maps, lists, arrays).',
    'defineBean registers five named values plus a map called "param", like a servlet storing model data before forwarding to a view.',
    '"user.name": EL finds the "user" bean, sees .name, and calls getName() through the BeanELResolver, giving "Asha".',
    '"user.admin ? \'Admin\' : \'Guest\'": isAdmin() returns true, so the ternary picks \'Admin\'.',
    '"items.size()" calls a method (allowed since EL 2.2); "items[0]" indexes the list and gives "Pen".',
    '"price * qty" multiplies 120 by 3 = 360; "price * qty > 300" is true. "10 / 4" gives 2.5, because EL division always produces a decimal result.',
    '"user.name += \'!\'" uses the EL 3.0 string concatenation operator. (In EL, + is only arithmetic.)',
    '"empty coupon" is true because the string is empty. empty is also true for null, empty collections, maps and arrays.',
    '"param.city" finds "Chennai" in the map; "param[\'country\']" finds no key, returns null, and the String conversion turns it into "" (an empty pair of brackets in the output).',
    'Finally a String method is called on a literal. The program ends; no server was needed because EL is an independent library.',
  ],
  diagram: {
    title: 'Model 2 (MVC): servlet controller + JSP view',
    ascii: `  Browser                 Tomcat
 ┌────────┐  GET /cart  ┌───────────────────────────────────────────────┐
 │        │────────────▶│  CartController (servlet)  = CONTROLLER        │
 │        │             │   1. read params, check login                 │
 │        │             │   2. cart = cartService.load()   ──▶ DB       │
 │        │             │   3. req.setAttribute("cart", cart) = MODEL    │
 │        │             │   4. forward("/WEB-INF/views/cart.jsp")        │
 │        │             │              │ (same request, server side)     │
 │        │             │              ▼                                 │
 │        │             │  cart.jsp → cart_jsp.class     = VIEW          │
 │        │             │   HTML + \${cart.total} + <c:forEach>          │
 │        │◀────────────│   writes HTML into the response               │
 └────────┘  200 HTML   └───────────────────────────────────────────────┘

 EL lookup for \${cart}:  pageScope → requestScope → sessionScope → applicationScope
 Not found anywhere → prints "" (empty), never "null"`,
  },
  mistakes: [
    { mistake: 'Putting business logic and JDBC code in scriptlets (<% Connection c = ... %>) inside the JSP.', fix: 'Keep pages logic-free. Load data in a servlet/controller or service, put it in request attributes, and display it with EL and JSTL.' },
    { mistake: 'Printing user input with ${param.q} or <%= request.getParameter("q") %> directly into HTML.', fix: 'Neither escapes HTML, so a value like <script>...</script> runs in the victim\'s browser (XSS). Use <c:out value="${param.q}"/> or fn:escapeXml(...).' },
    { mistake: 'Storing JSPs in the web root so users can open /cart.jsp directly and skip the controller.', fix: 'Place views under /WEB-INF/ (for example /WEB-INF/views/) so they are reachable only through a forward from a servlet.' },
    { mistake: 'Using <%! int count = 0; %> as a per-user or per-request counter.', fix: 'Declarations become fields of one shared servlet instance used by all threads. Use local variables, request attributes, or session attributes instead.' },
    { mistake: 'Writing response.sendRedirect("/WEB-INF/views/x.jsp") and expecting request attributes to be there.', fix: 'A redirect makes the browser send a new request, so attributes are lost and WEB-INF is not reachable. Use RequestDispatcher.forward for views.' },
    { mistake: 'Using javax.servlet.jsp.* imports or the old JSTL URI with Tomcat 10/11 and the jakarta JSTL jars.', fix: 'Use jakarta.servlet.jsp.* and jakarta.tags.core (or match the library versions exactly). Mixing javax and jakarta jars fails at runtime.' },
  ],
  realTimeUsage: [
    'Legacy Spring MVC applications configure an InternalResourceViewResolver with prefix "/WEB-INF/views/" and suffix ".jsp"; a controller method returning "orders" renders /WEB-INF/views/orders.jsp. Spring\'s form tag library (<form:form>, <form:input>) is a JSP taglib.',
    'Spring Boot supports JSP only with limits: you add tomcat-embed-jasper (and JSTL), set spring.mvc.view.prefix/suffix, and package as a WAR. The Spring Boot docs warn that JSPs do not work in an executable jar because of a hard-coded file pattern in Tomcat, and Undertow does not support JSP at all. For that reason new Spring Boot projects normally use Thymeleaf, which is auto-configured with spring-boot-starter-thymeleaf and templates in src/main/resources/templates.',
    'Many banking, insurance and government portals built with Struts 1/2 or plain servlets + JSP between 2000 and 2015 are still in production; maintenance work on them is common in service companies.',
    'Modern projects often have no server-side views at all: Spring Boot exposes REST/JSON endpoints and a React or Angular single-page app renders the HTML in the browser.',
    'Jakarta Faces (JSF) once used JSP as its view language but has used Facelets (XHTML) since JSF 2.0; JSP support in Faces was removed in Faces 4.0.',
  ],
  interview: [
    {
      q: 'What is JSP and how is it related to a servlet?',
      a: 'JSP (now Jakarta Server Pages) is a view technology where you write HTML with special JSP elements. The container translates each JSP into a servlet class on first use (Jasper in Tomcat), compiles it and runs it like any servlet. So every JSP is a servlet underneath; JSP just makes it easier to write markup-heavy output. Servlets are better for logic and control flow, JSPs for presentation.',
      followUps: ['What does the generated class extend in Tomcat?', 'Can a JSP have a doGet method?', 'Why are JSPs slower on the very first request?'],
    },
    {
      q: 'Explain the scripting elements and why scriptlets are discouraged.',
      a: 'There are three: a scriptlet <% code %> is copied into the service method, an expression <%= expr %> becomes out.print(expr), and a declaration <%! ... %> becomes a field or method of the generated servlet. Scriptlets are discouraged because they mix Java and HTML, are hard to test and reuse, invite business logic and SQL in views, do not escape output (XSS risk), and declarations create shared, thread-unsafe fields. EL and JSTL do the same display work with less code, and since JSP 2.0 you can disable scripting entirely with <scripting-invalid>true</scripting-invalid> in web.xml.',
      followUps: ['What is the difference between <%@ include %> and <jsp:include>?', 'Where does a declared variable live in memory?'],
    },
    {
      q: 'What is Expression Language and how does ${user.name} find its value?',
      a: 'EL is a small expression language evaluated by the jakarta.el engine. For ${user.name} it first resolves the identifier "user": if it is not an implicit object, it searches page, request, session and application scope in that order and takes the first attribute named "user". Then .name calls getName() (or reads a Map key "name"). Nulls and missing attributes are rendered as empty strings, so pages do not throw NullPointerException. You can force a scope with ${sessionScope.user.name}.',
      followUps: ['Name five EL implicit objects.', 'What does the empty operator return for an empty list?', 'Does ${...} escape HTML?'],
    },
    {
      q: 'Explain the Model 2 MVC architecture with servlets and JSP. How does Spring MVC relate to it?',
      a: 'In Model 2 a servlet is the controller: it receives every request, validates input, calls service/DAO code and stores the results (the model) as request attributes. It then forwards to a JSP (the view), usually under /WEB-INF so it cannot be called directly. The JSP only displays data with EL/JSTL. Spring MVC is the same pattern generalised: DispatcherServlet is a single front-controller servlet, your @Controller methods fill a Model, and a ViewResolver picks the view (a JSP, a Thymeleaf template, or JSON for REST).',
      followUps: ['Forward vs redirect: which one keeps request attributes?', 'Why does Spring Boot prefer Thymeleaf over JSP?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which JSP element prints the value of a Java expression into the page?',
      options: ['<% expr %>', '<%! expr %>', '<%= expr %>', '<%@ expr %>'], answer: 2,
      explanation: '<%= expr %> is an expression element; Jasper turns it into out.print(expr).',
      whyWrong: ['A scriptlet runs statements but does not print anything by itself.', 'A declaration defines fields or methods of the generated servlet.', '', '<%@ ... %> is a directive, an instruction to the translator.'],
    },
    {
      difficulty: 'BASIC', question: 'What does the container actually run when a browser requests a .jsp page?',
      options: ['A servlet class generated and compiled from the JSP', 'An HTML file stored on disk', 'A JavaScript file in the browser', 'The .jsp file interpreted line by line'], answer: 0,
      explanation: 'The JSP engine translates the page into a servlet, compiles it, and runs that servlet for every request.',
      whyWrong: ['', 'The output is HTML, but the server runs Java to produce it.', 'JSP runs entirely on the server.', 'JSP is compiled, not interpreted.'],
    },
    {
      difficulty: 'BASIC', question: 'Which JSTL core tag repeats its body for each element of a collection?',
      options: ['<c:if>', '<c:out>', '<c:choose>', '<c:forEach>'], answer: 3,
      explanation: '<c:forEach items="${list}" var="x"> loops over arrays, collections and maps.',
      whyWrong: ['<c:if> is a single condition.', '<c:out> prints one value with escaping.', '<c:choose> is if/else-if/else.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does this EL expression print in a JSP page?',
      code: `\${'5' + 3}`,
      options: ['53', '8', 'An error: cannot add String and int', '5 + 3'], answer: 1,
      explanation: 'In EL, + is always arithmetic. The string \'5\' is coerced to a number, so the result is 8. (Verified with jakarta.el.) Use += or concat() for string joining.',
      whyWrong: ['That is Java\'s behaviour, not EL\'s.', '', '\'5\' can be coerced to a number, so there is no error. (\'a\' + 3 would fail.)', 'The expression is evaluated, not printed literally.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A request has no attribute or parameter called "nickname". What does <p>${requestScope.nickname}</p> render?',
      options: ['<p>null</p>', 'A NullPointerException page', '<p></p>', 'A translation error'], answer: 2,
      explanation: 'EL coerces null to an empty string when writing template text, so nothing is printed between the tags.',
      whyWrong: ['EL never prints the word null for a missing value.', 'EL is null-safe here.', '', 'The expression is valid; it just evaluates to null.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A search page shows the search term. Which line is safe against XSS when the user types <script>alert(1)</script>?',
      options: ['You searched: ${param.q}', 'You searched: <c:out value="${param.q}"/>', 'You searched: <%= request.getParameter("q") %>', 'All three are safe because JSP escapes everything'], answer: 1,
      explanation: '<c:out> escapes <, >, &, \' and " by default (escapeXml="true"). Plain EL in template text and <%= %> print raw text.',
      whyWrong: ['Plain ${...} in template text is not escaped.', '', 'An expression element prints the raw string.', 'JSP does not escape output automatically.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the key difference between <%@ include file="a.jsp" %> and <jsp:include page="a.jsp"/>?',
      options: ['The directive copies the file in at translation time; the action includes the response of a.jsp at request time', 'They are identical', 'The directive works only for HTML files', 'The action copies the source at translation time; the directive runs at request time'], answer: 0,
      explanation: 'The include directive pastes source text into the page before compilation (one servlet, shared variables). jsp:include calls the other resource on each request via RequestDispatcher.include, so it can be dynamic.',
      whyWrong: ['', 'Their timing and behaviour differ.', 'The directive can include any text, including JSP fragments (.jspf).', 'This reverses the two.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Two users load this page at the same moment, many times. What is true?',
      code: `<%! int visits = 0; %>
<% visits++; %>
Visits: <%= visits %>`,
      options: ['Each user sees their own count starting at 1', 'visits is a local variable, so it is always 1', 'The page fails to compile', 'visits is a field of the one shared servlet instance, so all users share it and updates can be lost'], answer: 3,
      explanation: 'A declaration becomes an instance field. The container uses one instance with many threads, so visits++ is a data race.',
      whyWrong: ['There is one instance for all users, not one per user.', 'That would be true for a variable declared in a scriptlet <% int visits = 0; %>.', 'This is valid JSP.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In the Model 2 (MVC) pattern, what does the servlet controller typically do after loading data?',
      options: ['Writes all the HTML with out.println', 'Calls request.setAttribute(...) and forwards to a JSP under /WEB-INF', 'Redirects to the JSP so the browser loads it directly', 'Stores the data in a static field for the JSP'], answer: 1,
      explanation: 'The controller puts the model into request scope and forwards (server side, same request) to the view.',
      whyWrong: ['That is the pre-MVC "fat servlet" style JSP was created to avoid.', '', 'A redirect starts a new request; the attributes would be lost and /WEB-INF is not reachable.', 'Static fields are shared by all users and threads.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do Spring Boot guides recommend Thymeleaf instead of JSP?',
      options: ['JSP cannot display data from a database', 'Thymeleaf is faster in all cases', 'JSP has limitations with embedded containers: it needs WAR packaging, does not work in an executable jar, and Undertow does not support it', 'JSP was removed from Java 17'], answer: 2,
      explanation: 'The Spring Boot reference documentation lists these JSP limitations. Thymeleaf templates work from the classpath inside an executable jar and are auto-configured.',
      whyWrong: ['JSP can display any model data.', 'Performance is not the reason given.', '', 'JSP is a Jakarta EE specification, not part of the JDK, and is still supported by Tomcat.'],
    },
  ],
  keyDefinitions: [
    { term: 'JSP (Jakarta Server Pages)', meaning: 'A text/HTML template with JSP elements that the container translates into a servlet.' },
    { term: 'Directive', meaning: '<%@ page | include | taglib %>: an instruction to the JSP translator, produces no output by itself.' },
    { term: 'Scriptlet / expression / declaration', meaning: '<% code %> goes into _jspService(); <%= expr %> becomes out.print(expr); <%! ... %> becomes a field or method.' },
    { term: 'Expression Language (EL)', meaning: '${...} syntax for reading attributes, properties and implicit objects; null-safe and evaluated by the jakarta.el engine.' },
    { term: 'JSTL', meaning: 'Jakarta Standard Tag Library: tags such as <c:if>, <c:forEach>, <c:out> that replace Java code in pages.' },
    { term: 'Model 2', meaning: 'MVC for Java web apps: servlet controller, JavaBeans/attributes as model, JSP as view.' },
  ],
  importantNotes: [
    'Every JSP becomes a servlet; JSP is a convenience for writing views, not a different runtime.',
    'EL scope search order: page → request → session → application. Missing values print as empty text.',
    '${...} in template text does NOT escape HTML. Use <c:out> or fn:escapeXml for user input.',
    'Keep JSPs under /WEB-INF and reach them only through a forward from a controller.',
    'Jakarta EE 9+ uses jakarta.servlet.jsp.*; the JSTL URI in Jakarta EE 10 is jakarta.tags.core.',
    'Spring Boot: JSP needs WAR packaging and tomcat-embed-jasper; Thymeleaf is the usual choice.',
  ],
  quickRevision: [
    'Directives: page, include (translation time), taglib.',
    'Scripting: <% %> code, <%= %> print, <%! %> field/method. Avoid in new code.',
    'EL implicit objects: param, paramValues, header, cookie, initParam, pageScope, requestScope, sessionScope, applicationScope, pageContext.',
    'JSTL core: c:if, c:choose/when/otherwise, c:forEach, c:out (escapes), c:set, c:url.',
    'MVC: servlet sets attributes → forward → JSP renders. Spring MVC = DispatcherServlet + ViewResolver doing the same.',
  ],
}
