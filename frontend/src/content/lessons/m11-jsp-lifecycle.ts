import type { Lesson } from '../types'

export const jspLifecycle: Lesson = {
  slug: 'm11-jsp-lifecycle',
  javaVersion: 'Jakarta EE 10/11 (Tomcat 10.1/11)',
  readMinutes: 20,
  kidExplanation:
    'Think of a recipe written in English that a robot chef cannot read. The first time someone orders that dish, a translator rewrites the recipe into robot language (translation), the robot learns it by heart (compilation and loading), gets its kitchen ready once (jspInit), and then cooks the dish again and again for every order (_jspService). When the restaurant closes, the robot cleans the kitchen (jspDestroy). If the cook changes the English recipe, the translator rewrites it again.',
  simplerExplanation:
    'A JSP is turned into a normal Java servlet before it can run. That happens once, then the servlet answers many requests. Another example: a teacher writes a question paper by hand (the .jsp). The first time it is needed, the office types it up and prints a master copy (the generated servlet class). After that, photocopies are made from the master for every student (each request). Only when the teacher edits the paper is a new master copy made.',
  definition:
    'The JSP lifecycle is the sequence a JSP page goes through inside the container: translation (the JSP engine, Jasper in Tomcat, converts the .jsp into servlet Java source), compilation (into a .class file), class loading, instantiation, initialisation (jspInit()), request processing (_jspService() once per request, on many threads), and destruction (jspDestroy()). The first two steps happen on the first request or during precompilation, and again when the file changes if development mode is on.',
  why: [
    'It explains why the very first request to a JSP is slow and later requests are fast: translation and compilation happen once.',
    'It explains where your code ends up: template text and scriptlets go into _jspService(), declarations become fields, and that decides what is thread-safe.',
    'Compile errors in a JSP appear at runtime (HTTP 500 with a Jasper error) instead of at build time, unless you precompile. Knowing the lifecycle helps you read those errors.',
    'It is a classic interview topic: "Explain the JSP lifecycle" and "Which JSP method can you override?" come up often in Java web interviews.',
    'It shows that JSP is built on the servlet lifecycle (init → service → destroy), which also underlies DispatcherServlet in Spring.',
  ],
  realWorld: {
    title: 'Deploying a fix to a legacy portal',
    text: 'A support engineer changes a label in invoice.jsp on a running Tomcat. In development mode, Jasper notices the file is newer than the generated class, re-translates and recompiles it on the next request, and the change appears without a restart. In production the team sets development=false, so Tomcat does not check timestamps on every request, and they precompile all JSPs during the build (for example with Tomcat\'s JspC tool) so that the first customer does not wait for compilation and syntax errors fail the build instead of the live site.',
  },
  internal: [
    'Translation: Jasper parses hello.jsp and writes Java source for a class named hello_jsp in package org.apache.jsp. In Tomcat the files live under work/Catalina/<host>/<app>/org/apache/jsp/ (for example work/Catalina/localhost/ROOT/org/apache/jsp/hello_jsp.java), which is a handy place to look when debugging.',
    'Compilation: Jasper compiles the source into hello_jsp.class (Tomcat uses the Eclipse JDT compiler by default). A syntax error in a scriptlet surfaces as a JasperException with the JSP line number.',
    'Loading and instantiation: the class is loaded by a dedicated JSP class loader (so it can be replaced later) and one instance is created, exactly like a servlet declared without SingleThreadModel.',
    'Initialisation: the container calls init(ServletConfig). The generated class extends org.apache.jasper.runtime.HttpJspBase, whose final init() calls jspInit() (which you may override in a declaration) and then _jspInit() (Jasper\'s own setup, such as the tag handler pools).',
    'Request processing: for each request, HttpJspBase\'s final service() calls _jspService(request, response). You must not define _jspService yourself; Jasper generates it from the page body. Many threads can run it at the same time on the same instance.',
    'Implicit objects are local variables declared at the top of _jspService: request and response (parameters), pageContext, session (only if session="true", the default), application (ServletContext), config (ServletConfig), out (a buffered JspWriter), page (this), and exception (only in pages with isErrorPage="true"). Because they are locals, each request gets its own references.',
    'Declarations <%! %> are placed outside _jspService, so they become instance fields or methods of the single shared instance. A field declared there is shared by every request and every user and is not thread-safe.',
    'Destruction: when the application is undeployed, reloaded or the server stops, the container calls destroy(), which calls jspDestroy() and _jspDestroy(). Release resources there.',
    'Re-translation: with development="true" (the default for Tomcat\'s JspServlet) Jasper checks the .jsp timestamp (at most every modificationTestInterval seconds, default 4) and regenerates the servlet when the file is newer. In production, development="false" turns off per-request checks; checkInterval can enable background checking instead.',
  ],
  syntax: {
    code: `<%-- hello.jsp : the page you write --%>
<%@ page contentType="text/html;charset=UTF-8" %>
<%! private int hits = 0;                                  // declaration
    public void jspInit()    { log("hello.jsp ready"); }
    public void jspDestroy() { log("hello.jsp removed"); } %>
<% int local = 0; hits++; local++; %>
<p>Hello, <%= request.getParameter("name") %>! hits=<%= hits %>, local=<%= local %></p>

// ---------- hello_jsp.java : what Jasper generates (simplified) ----------
package org.apache.jsp;

public final class hello_jsp extends org.apache.jasper.runtime.HttpJspBase {
    private int hits = 0;                                  // from <%! %> : a FIELD
    public void jspInit()    { log("hello.jsp ready"); }
    public void jspDestroy() { log("hello.jsp removed"); }

    public void _jspService(HttpServletRequest request, HttpServletResponse response)
            throws IOException, ServletException {
        final PageContext pageContext;
        HttpSession session = null;
        final ServletContext application;
        final ServletConfig config;
        JspWriter out = null;
        final Object page = this;
        try {
            response.setContentType("text/html;charset=UTF-8");
            pageContext = _jspxFactory.getPageContext(this, request, response,
                    null, true, 8192, true);
            application = pageContext.getServletContext();
            config = pageContext.getServletConfig();
            session = pageContext.getSession();
            out = pageContext.getOut();

            int local = 0; hits++; local++;                // from <% %> : LOCAL code
            out.write("<p>Hello, ");
            out.print(request.getParameter("name"));       // from <%= %>
            out.write("! hits=");
            out.print(hits);
            out.write(", local=");
            out.print(local);
            out.write("</p>\\n");
        } catch (Throwable t) {
            // forwards to the error page or rethrows
        } finally {
            _jspxFactory.releasePageContext(pageContext);
        }
    }
}`,
    note: 'The generated code is abridged: real Jasper output also has _jspInit()/_jspDestroy(), dependency tracking, and more careful exception handling. Look in Tomcat\'s work/ directory to see the full file for your own pages.',
  },
  example: {
    title: 'A hand-written "generated JSP servlet" on real embedded Tomcat',
    code: `import jakarta.servlet.ServletConfig;
import jakarta.servlet.ServletContext;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.io.PrintWriter;
import java.net.URI;
import java.net.http.*;
import java.util.*;

public class Main {
    static final List<String> LOG = Collections.synchronizedList(new ArrayList<>());

    // Plays the role of Jasper's HttpJspBase (simplified)
    public abstract static class MiniHttpJspBase extends HttpServlet {
        @Override
        public final void init(ServletConfig config) throws ServletException {
            super.init(config);
            jspInit();
        }
        @Override
        protected final void service(HttpServletRequest req, HttpServletResponse resp)
                throws ServletException, IOException {
            _jspService(req, resp);
        }
        @Override
        public final void destroy() { jspDestroy(); }
        public void jspInit() { }
        public void jspDestroy() { }
        public abstract void _jspService(HttpServletRequest request,
                HttpServletResponse response) throws ServletException, IOException;
    }

    // Simplified version of what Jasper generates for hello.jsp
    public static final class hello_jsp extends MiniHttpJspBase {
        private int hits = 0;                      // <%! int hits = 0; %> -> FIELD

        @Override public void jspInit()    { LOG.add("jspInit()"); }
        @Override public void jspDestroy() { LOG.add("jspDestroy()"); }

        @Override
        public void _jspService(HttpServletRequest request, HttpServletResponse response)
                throws IOException {
            LOG.add("_jspService() name=" + request.getParameter("name"));
            response.setContentType("text/html;charset=UTF-8");
            ServletContext application = getServletContext();   // implicit objects
            Object page = this;                                  // are LOCAL variables
            PrintWriter out = response.getWriter();              // (real one: JspWriter)
            int local = 0;                         // <% int local = 0; %> -> LOCAL
            hits++;
            local++;
            out.write("<p>Hello, ");
            out.print(request.getParameter("name"));   // <%= request.getParameter("name") %>
            out.write("! hits=");
            out.print(hits);
            out.write(", local=");
            out.print(local);
            out.write("</p>\\n");
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        Tomcat.addServlet(ctx, "hello_jsp", new hello_jsp());
        ctx.addServletMapping("/hello.jsp", "hello_jsp");
        tomcat.start();
        LOG.add("Tomcat started (page not initialised yet)");
        int port = tomcat.getConnector().getLocalPort();

        HttpClient client = HttpClient.newHttpClient();
        for (String name : List.of("Asha", "Ravi", "Meena")) {
            HttpRequest req = HttpRequest.newBuilder(
                URI.create("http://localhost:" + port + "/hello.jsp?name=" + name)).build();
            HttpResponse<String> r = client.send(req, HttpResponse.BodyHandlers.ofString());
            System.out.print(r.statusCode() + " " + r.body());
        }

        tomcat.stop();
        tomcat.destroy();
        System.out.println("--- lifecycle log ---");
        LOG.forEach(System.out::println);
    }
}`,
    output: `200 <p>Hello, Asha! hits=1, local=1</p>
200 <p>Hello, Ravi! hits=2, local=1</p>
200 <p>Hello, Meena! hits=3, local=1</p>
--- lifecycle log ---
Tomcat started (page not initialised yet)
jspInit()
_jspService() name=Asha
_jspService() name=Ravi
_jspService() name=Meena
jspDestroy()`,
    lineByLine: [
      { lines: '1-11', text: 'Imports for the Servlet API (jakarta.servlet), embedded Tomcat (org.apache.catalina) and the JDK HttpClient. Compile and run with tomcat-embed-core on the classpath. Tomcat writes its own log lines to stderr; the output shown is stdout only.' },
      { lines: '14', text: 'A thread-safe list that records lifecycle events. The servlet methods run on Tomcat threads, so instead of printing from there we collect events and print them from main at the end, which keeps the output order fixed.' },
      { lines: '16-34', text: 'Our stand-in for Jasper\'s HttpJspBase. Like the real one, init(), service() and destroy() are final: the container calls them, and they delegate to jspInit(), _jspService() and jspDestroy(). Jasper is not available here, so this is a simplified version of what Jasper generates, not real Jasper output.' },
      { lines: '36-37', text: 'The class Jasper would generate for hello.jsp is called hello_jsp (dots and other illegal characters become underscores).' },
      { lines: '38', text: 'A <%! %> declaration becomes an instance FIELD. There is only one hello_jsp object, so hits is shared by all requests and all users.' },
      { lines: '40-41', text: 'jspInit() and jspDestroy() are the two lifecycle hooks a JSP author may override (inside a declaration).' },
      { lines: '43-46', text: '_jspService() is generated from the page body and runs once per request. Page authors never write it by hand.' },
      { lines: '47-50', text: 'Implicit objects are created as LOCAL variables at the start of _jspService. Real Jasper also creates pageContext, session and config, and out is a buffered JspWriter instead of a PrintWriter.' },
      { lines: '51-53', text: 'Code from a scriptlet goes inside the method, so local is a new variable for every request: it is always 1, while the field hits keeps growing.' },
      { lines: '54-60', text: 'Template text becomes out.write("...") and each <%= expr %> becomes out.print(expr). Note that the name is printed without HTML escaping, just like real <%= %>.' },
      { lines: '64-72', text: 'Starts Tomcat on a free port (port 0) and registers the "generated" servlet at /hello.jsp, which is roughly what Tomcat\'s JspServlet does after compiling the page. The servlet has no load-on-startup, so it is not initialised yet.' },
      { lines: '73', text: 'Logged after start: notice in the output that jspInit() comes AFTER this line, because a servlet without load-on-startup is initialised lazily on its first request.' },
      { lines: '76-82', text: 'Three real HTTP GET requests. The first triggers loading and jspInit(); all three run _jspService().' },
      { lines: '84-87', text: 'Stopping Tomcat destroys the servlet, which triggers jspDestroy(). Then the collected lifecycle log is printed.' },
    ],
  },
  execution: [
    'main() creates an embedded Tomcat, a root context and one servlet instance of hello_jsp, mapped to /hello.jsp. tomcat.start() opens the HTTP port. The log records "Tomcat started".',
    'Request 1 (name=Asha) arrives. The servlet has never been initialised, so Tomcat calls init(config), which calls jspInit(). In real Tomcat, this is also the moment Jasper would translate and compile hello.jsp if no up-to-date class existed.',
    'Tomcat calls service(), which calls _jspService(). local starts at 0 and becomes 1; the field hits becomes 1. The HTML "<p>Hello, Asha! hits=1, local=1</p>" is written and the client prints status 200 and the body.',
    'Request 2 (Ravi): no init this time. _jspService() runs again on the same instance: hits becomes 2, local is a fresh local variable and is 1 again.',
    'Request 3 (Meena): hits becomes 3, local is still 1. This proves declarations are shared state while scriptlet variables are per request.',
    'tomcat.stop() stops the context, and the container calls destroy() → jspDestroy(). tomcat.destroy() releases the remaining resources.',
    'main prints the lifecycle log in order: started, jspInit (once), _jspService (three times), jspDestroy (once).',
  ],
  diagram: {
    title: 'JSP lifecycle inside Tomcat',
    ascii: `   hello.jsp (you write)
        │  first request, precompile, or file changed (development mode)
        ▼
  ┌──────────────┐  Jasper   ┌────────────────┐  JDT/javac  ┌────────────────┐
  │ 1 TRANSLATE  │──────────▶│ hello_jsp.java │────────────▶│ hello_jsp.class│
  └──────────────┘           └────────────────┘  2 COMPILE  └───────┬────────┘
                                                                     │
          3 LOAD class (JSP class loader)  →  4 INSTANTIATE (one object)
                                                                     │
                                                                     ▼
                                                     ┌──────────────────────────┐
                                                     │ 5 jspInit()     (once)   │
                                                     └────────────┬─────────────┘
                     request 1 ─┐                                 ▼
                     request 2 ─┼─ many threads ─▶ ┌──────────────────────────┐
                     request N ─┘                  │ 6 _jspService(req, resp) │
                                                   │   locals: request, out,  │
                                                   │   session, application...│
                                                   └────────────┬─────────────┘
                                   undeploy / reload / shutdown  ▼
                                                     ┌──────────────────────────┐
                                                     │ 7 jspDestroy()  (once)   │
                                                     └──────────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Trying to override _jspService() in a JSP declaration.', fix: 'Jasper generates _jspService() from the page body; defining it yourself causes a compile error. Override only jspInit() and jspDestroy().' },
    { mistake: 'Keeping per-user data in a declaration, e.g. <%! String currentUser; %>.', fix: 'Declarations are fields of one shared instance used by many threads, so users overwrite each other. Use local variables, request attributes or the session.' },
    { mistake: 'Assuming the JSP was checked when the WAR was built and discovering a syntax error only when a user opens the page.', fix: 'Precompile JSPs in the build (Tomcat JspC, or the jspc Maven plugin) so errors fail the build and the first request is fast.' },
    { mistake: 'Leaving development="true" in production and wondering about extra file-system checks.', fix: 'Set development to false for the JspServlet in production (conf/web.xml) and deploy precompiled or redeploy on change.' },
    { mistake: 'Thinking jspInit() runs for every request because the page changes per user.', fix: 'jspInit() runs once per servlet instance. Per-request work belongs in the page body (_jspService).' },
    { mistake: 'Using the exception implicit object in a normal page.', fix: 'exception exists only in pages marked <%@ page isErrorPage="true" %>.' },
  ],
  realTimeUsage: [
    'Tomcat\'s conf/web.xml maps *.jsp and *.jspx to org.apache.jasper.servlet.JspServlet, the servlet that drives translation, compilation and dispatch to the generated classes. Its init parameters (development, checkInterval, modificationTestInterval, compilerSourceVM) are what teams tune in production.',
    'Build pipelines for large legacy WAR applications often run JSP precompilation so that the generated servlets are packaged in the WAR and mapped in web.xml.',
    'When a legacy page throws "Unable to compile class for JSP", engineers open the generated *_jsp.java under Tomcat\'s work/ directory to find the faulty line.',
    'In Spring Boot, adding org.apache.tomcat.embed:tomcat-embed-jasper registers the same JspServlet in the embedded Tomcat; Spring Boot also exposes server.servlet.jsp.init-parameters.* (for example development) and server.servlet.jsp.registered.',
    'The lifecycle maps one to one onto the servlet lifecycle that Spring\'s DispatcherServlet follows: init once (creating the WebApplicationContext), service per request, destroy on shutdown.',
  ],
  interview: [
    {
      q: 'Explain the JSP lifecycle.',
      a: 'Translation (Jasper converts the .jsp to servlet source), compilation (to a .class), loading of the class, instantiation (one instance), initialisation via jspInit(), request handling via _jspService() for every request on many threads, and finally jspDestroy() when the page is unloaded. Translation and compilation happen on the first request (or during precompilation) and again when the JSP changes in development mode. Everything after compilation is the ordinary servlet lifecycle.',
      followUps: ['Which of these methods can you override?', 'When exactly is translation triggered again?', 'How can you avoid the slow first request?'],
    },
    {
      q: 'Why can you override jspInit() and jspDestroy() but not _jspService()?',
      a: 'jspInit() and jspDestroy() are hooks defined by the JspPage interface for page authors, with empty default behaviour in the base class. _jspService() (from HttpJspPage) is generated by the container from the page\'s template text, scriptlets and expressions. The underscore signals it belongs to the container; writing your own would duplicate the generated method and fail to compile.',
      followUps: ['What does the generated class extend in Tomcat?', 'What do HttpJspBase\'s init() and service() do?'],
    },
    {
      q: 'Where do the implicit objects come from, and why are they not available inside a declaration?',
      a: 'They are local variables (or parameters) of _jspService(): request and response are its parameters; pageContext, session, application, config, out and page are declared and initialised at the start of the method; exception is added in error pages. A declaration produces a method or field outside _jspService(), so those local variables are not in scope there. Inside a declared method you would have to pass them in or use getServletContext()/getServletConfig().',
      followUps: ['Which implicit object is missing when session="false"?', 'What is the type of out and why is it buffered?'],
    },
    {
      q: 'Is a JSP thread-safe?',
      a: 'Not automatically. The container creates one instance and calls _jspService() concurrently from many request threads. Local variables from scriptlets are safe because each thread has its own stack, but fields from <%! %> declarations and any shared objects in application or session scope can be accessed concurrently. The old isThreadSafe="false" page attribute relied on SingleThreadModel, which was deprecated in Servlet 2.4 and removed in Servlet 6.0, so the fix is to avoid mutable shared state or synchronise properly.',
      followUps: ['How would you count total page views safely?', 'What happens to session attributes when two tabs of the same user hit the page at once?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What is the correct order of the first steps of the JSP lifecycle?',
      options: ['Compilation → Translation → jspInit()', 'Translation → Compilation → Loading → Instantiation → jspInit()', 'jspInit() → Translation → Compilation', 'Loading → Translation → jspDestroy()'], answer: 1,
      explanation: 'The .jsp is first translated to Java, then compiled, loaded, instantiated and initialised.',
      whyWrong: ['You cannot compile Java source that has not been generated yet.', '', 'jspInit() needs an instance, which needs a compiled class.', 'jspDestroy() is the last step, not an early one.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method is called once for every request to a JSP?',
      options: ['jspInit()', 'jspDestroy()', '_jspService()', 'main()'], answer: 2,
      explanation: '_jspService() handles each request; jspInit() and jspDestroy() run once.',
      whyWrong: ['Runs once after instantiation.', 'Runs once when the page is unloaded.', '', 'Web components have no main method; the container calls them.'],
    },
    {
      difficulty: 'BASIC', question: 'In Tomcat, which component translates JSP pages into servlets?',
      options: ['Jasper', 'Catalina', 'Coyote', 'Hibernate'], answer: 0,
      explanation: 'Jasper is Tomcat\'s JSP engine. Catalina is the servlet container, Coyote is the HTTP connector.',
      whyWrong: ['', 'Catalina runs servlets but delegates JSP translation to Jasper.', 'Coyote handles the HTTP protocol and sockets.', 'Hibernate is an ORM, unrelated to JSP.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The same page is requested three times, one after another. What does the third response show?',
      code: `<%! int a = 0; %>
<% int b = 0; a++; b++; %>
a=<%= a %> b=<%= b %>`,
      options: ['a=1 b=1', 'a=3 b=3', 'a=1 b=3', 'a=3 b=1'], answer: 3,
      explanation: 'a is a field of the single instance and keeps its value (1, 2, 3). b is a local variable in _jspService, so it is 1 every time. The runnable example shows exactly this with hits and local.',
      whyWrong: ['a is not reset between requests.', 'b is re-created on every request.', 'This swaps the behaviour of field and local.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'When does Jasper translate a JSP again after it has already been compiled once?',
      options: ['On every request', 'When the .jsp file is newer than the generated class and development mode (or checkInterval) is enabled', 'Only when the JVM restarts', 'Never; a JSP is translated only once in its life'], answer: 1,
      explanation: 'Jasper compares timestamps and regenerates the servlet when the source changed, if checking is enabled.',
      whyWrong: ['That would be extremely slow; compiled classes are reused.', '', 'A restart is not required, and the work directory can survive restarts.', 'Changed files are re-translated in development mode.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which implicit object is available only in a page declared with isErrorPage="true"?',
      options: ['exception', 'pageContext', 'application', 'config'], answer: 0,
      explanation: 'The exception variable is generated only for error pages.',
      whyWrong: ['', 'pageContext exists in every page.', 'application exists in every page.', 'config exists in every page.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why does this JSP fail to compile?',
      code: `<%! public void helper() {
      out.println("hi");
   } %>`,
      options: ['println is not a JspWriter method', 'Methods cannot be declared in a JSP', 'out is a local variable of _jspService(), so it is not visible in a declared method', 'helper() must be static'], answer: 2,
      explanation: 'Declarations go outside _jspService(); implicit objects such as out are locals inside it.',
      whyWrong: ['JspWriter has println methods.', 'Declarations can define methods.', '', 'Instance methods are fine; static would make it worse.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In Tomcat, what does the class generated from a JSP extend?',
      options: ['jakarta.servlet.GenericServlet directly', 'org.apache.jasper.runtime.HttpJspBase', 'java.lang.Thread', 'jakarta.servlet.Filter'], answer: 1,
      explanation: 'HttpJspBase extends HttpServlet and implements HttpJspPage; its final service() calls _jspService().',
      whyWrong: ['It inherits from GenericServlet only indirectly, through HttpServlet.', '', 'Servlets are not threads; the container provides threads.', 'A Filter is a different component.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Users complain that the first visit to each page after a deployment is slow. What is the standard fix?',
      options: ['Increase the session timeout', 'Use more scriptlets', 'Precompile the JSPs during the build (e.g. Tomcat JspC) or use load-on-startup', 'Make every JSP isThreadSafe="false"'], answer: 2,
      explanation: 'The delay is translation and compilation on the first request. Precompiling moves that work to the build.',
      whyWrong: ['Sessions are unrelated to compilation time.', 'Scriptlets do not change when compilation happens.', '', 'That attribute is about concurrency and relies on a removed API.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An interviewer asks: "Is a JSP page thread-safe by default?" Best answer?',
      options: ['Yes, the container creates a new instance for each request', 'Yes, because _jspService() is synchronized', 'No, only session attributes are shared', 'No: one instance serves concurrent requests, so declared fields and shared scopes need care; scriptlet locals are safe'], answer: 3,
      explanation: 'Single instance, many threads: locals are per thread, fields and application/session attributes are shared.',
      whyWrong: ['There is one instance per page, not per request.', '_jspService() is not synchronized.', 'Declared fields and application attributes are shared too.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Translation', meaning: 'Jasper converting a .jsp into the Java source of a servlet class (e.g. hello_jsp.java).' },
    { term: 'HttpJspBase', meaning: 'Tomcat\'s base class for generated JSP servlets; its final init/service/destroy call jspInit/_jspService/jspDestroy.' },
    { term: '_jspService()', meaning: 'Generated per-request method containing the page body; never written by hand.' },
    { term: 'jspInit() / jspDestroy()', meaning: 'Overridable one-time hooks for setup and cleanup.' },
    { term: 'Precompilation', meaning: 'Translating and compiling JSPs at build time (JspC) instead of on the first request.' },
    { term: 'Development mode', meaning: 'Jasper setting that checks .jsp timestamps and recompiles changed pages automatically.' },
  ],
  importantNotes: [
    'A JSP is translated and compiled once, then runs like a servlet: one instance, many threads.',
    'Override jspInit() and jspDestroy() only; _jspService() is generated.',
    'Implicit objects are locals of _jspService(); declarations are outside it.',
    'Declared fields are shared and not thread-safe; scriptlet variables are per request.',
    'Precompile JSPs and set development=false in production.',
  ],
  quickRevision: [
    'Translate → Compile → Load → Instantiate → jspInit() → _jspService() × N → jspDestroy().',
    'Generated class: org.apache.jsp.hello_jsp extends HttpJspBase (Tomcat).',
    'Nine implicit objects: request, response, out, session, application, config, pageContext, page, exception.',
    'Re-translation: first request, precompile, or changed file in development mode.',
    'JspServlet (mapped to *.jsp) drives everything; Spring Boot registers it when tomcat-embed-jasper is present.',
  ],
}
