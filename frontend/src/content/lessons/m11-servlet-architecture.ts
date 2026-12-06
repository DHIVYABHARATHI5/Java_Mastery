import type { Lesson } from '../types'

export const servletArchitecture: Lesson = {
  slug: 'm11-servlet-architecture',
  javaVersion: 'Jakarta Servlet 6.x (Tomcat 10.1 / 11)',
  readMinutes: 24,
  kidExplanation:
    'Think of a big apartment building with a security guard at the gate. Visitors (browser requests) arrive at the gate. The guard (Tomcat) checks which flat they want, maybe sends them past a metal detector first (filters), and then takes them to the right flat (servlet). The people living in the flats never have to stand at the gate or learn how the lift works. They just open their door when someone is brought to them. Tomcat is the building and the guard; your servlets are the flats; the URL is the flat number.',
  simplerExplanation:
    'A post office sorting centre: letters arrive at the loading dock (the connector), get sorted by pin code (URL mapping), and are dropped into the right postman\'s bag (the servlet). The postman only delivers; he does not run the sorting machine. Another example: a hospital reception. Every patient goes to reception first (the front controller), which looks at the problem and sends them to the right doctor (controller method). Spring\'s DispatcherServlet is that one reception desk, sitting in front of all your @Controller "doctors".',
  definition:
    'A servlet container (also called a web container) is the runtime that implements the Jakarta Servlet specification. It listens on a port, parses HTTP, manages threads, creates and manages servlets, filters and listeners, maps URLs to servlets, and handles sessions and security. Apache Tomcat is the most widely used one (others: Jetty, Undertow). A servlet is a Java class implementing jakarta.servlet.Servlet, usually by extending HttpServlet, that the container calls to handle requests. Your code never opens a socket; the container calls your servlet with ready-made request and response objects.',
  why: [
    'Every Spring Boot web application runs on this architecture: an embedded servlet container, a filter chain (including Spring Security), and one servlet, the DispatcherServlet.',
    'Understanding the request path (connector → filters → servlet) tells you where to put cross-cutting code such as logging, authentication and CORS.',
    'URL pattern rules decide which servlet handles a request. Getting them wrong causes 404s or a servlet that swallows static files.',
    'ServletConfig vs ServletContext, the servlet class hierarchy, and the front controller pattern are frequent interview questions.',
    'Choosing between an executable JAR with embedded Tomcat and a WAR on a standalone Tomcat is a real deployment decision.',
  ],
  realWorld: {
    title: 'An airport',
    text: 'The airport (Server) has a terminal (Service). The terminal has entrance gates (Connectors, one for HTTP on 8080, maybe another for HTTPS on 8443) and a control centre (Engine) that routes passengers. Inside, there are separate airline zones by hostname (Host, e.g. localhost), each airline runs its own check-in area (Context = one web application, e.g. /shop), and each counter in that area (Wrapper) is staffed by one agent (your servlet). Every passenger passes security (filters) before reaching a counter. A big airline may put one main enquiry desk (the front controller) in front of all its counters and send people onwards from there.',
  },
  internal: [
    'Tomcat\'s Catalina engine is a tree of components: Server (the whole JVM process) → Service (groups connectors with one engine) → Connector(s) (HTTP/1.1, HTTP/2, AJP; each has a protocol handler and a thread pool) + Engine (the request-processing container) → Host (a virtual host, e.g. localhost) → Context (one web application, identified by its context path) → Wrapper (one servlet declaration). The runnable example prints this tree.',
    'Request path: the connector\'s acceptor accepts the TCP connection; a worker thread from the pool (maxThreads, 200 by default) parses the HTTP request. CoyoteAdapter maps the URL to Host → Context → Wrapper, then the request flows through each container\'s Valve pipeline (access logging, error reporting) to the StandardWrapperValve, which builds the filter chain for this URL and calls it. The last link of the chain calls servlet.service(). The response travels back the same way, and the thread returns to the pool. This is the classic thread-per-request model; on Java 21+ Spring Boot can run these on virtual threads (spring.threads.virtual.enabled=true).',
    'Class hierarchy: jakarta.servlet.Servlet is the interface (init, service, destroy, getServletConfig, getServletInfo). GenericServlet is an abstract, protocol-independent class that implements Servlet and ServletConfig and stores the config for you. HttpServlet extends GenericServlet, implements service() to dispatch by HTTP method to doGet/doPost/doPut/doDelete/doHead/doOptions/doTrace, and returns 405 Method Not Allowed for methods you did not override.',
    'ServletConfig: one per servlet declaration. Gives the servlet name, its init parameters (<init-param>), and the ServletContext. ServletContext: one per web application (per Context). Holds context parameters (<context-param>), application-wide attributes, resource access (getResource, getRealPath), the RequestDispatcher, logging, and the dynamic registration API (addServlet, addFilter, addListener).',
    'URL pattern types, matched against the path after the context path: exact ("/catalog/list"), path prefix ("/catalog/*"), extension ("*.do"), default ("/"). There is also "" (empty string), which matches only the context root. Matching order: 1) exact match; 2) longest path prefix; 3) extension; 4) the default servlet. The first rule that matches wins, so /catalog/x.do goes to /catalog/* even though *.do also matches.',
    'For a "/*" or "/prefix/*" match, getServletPath() is the prefix and getPathInfo() is the rest. For "/" (default) and extension matches, getServletPath() is the whole path and getPathInfo() is null. That is why Spring\'s DispatcherServlet, mapped to "/", sees the full path in servletPath.',
    'Front controller pattern: one servlet receives every request and delegates to handlers. Spring MVC\'s DispatcherServlet is mapped to "/" (it replaces the container\'s default servlet) and uses HandlerMappings to find the @Controller method, HandlerAdapters to call it, and message converters or view resolvers to write the result. Static files in Boot are served by Spring\'s ResourceHttpRequestHandler through the same DispatcherServlet.',
    'Jakarta EE history: Oracle handed Java EE to the Eclipse Foundation in 2017. Because the javax trademark stayed with Oracle, Jakarta EE 8 (2019) kept javax.*, but Jakarta EE 9 (2020, Servlet 5.0) renamed every package to jakarta.*. Servlet 6.0 is Jakarta EE 10 (Tomcat 10.1), Servlet 6.1 is Jakarta EE 11 (Tomcat 11). Spring Boot 3+ requires jakarta.*.',
    'Embedded vs standalone: standalone Tomcat is installed on a server, and you deploy WAR files into its webapps folder; one Tomcat can host many apps, configured by server.xml. Embedded Tomcat is a library (tomcat-embed-core) inside your application; your main method creates and starts it. Spring Boot does this in TomcatServletWebServerFactory, giving one app per JVM in an executable JAR, which suits containers and Kubernetes.',
  ],
  syntax: {
    code: `// ---- Servlet type hierarchy (simplified signatures) ----
public interface Servlet {
    void init(ServletConfig config) throws ServletException;
    void service(ServletRequest req, ServletResponse res) throws ServletException, IOException;
    void destroy();
    ServletConfig getServletConfig();
    String getServletInfo();
}
public abstract class GenericServlet implements Servlet, ServletConfig, Serializable { ... }
public abstract class HttpServlet extends GenericServlet {
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) ... // 405 unless overridden
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) ...
    // doPut, doDelete, doHead, doOptions, doTrace, doPatch (Servlet 6.1)
}

// ---- How you'd write it in a WAR deployed to Tomcat ----
@WebServlet(urlPatterns = {"/catalog/*"},
            initParams = @WebInitParam(name = "label", value = "path prefix"))
public class CatalogServlet extends HttpServlet { ... }

<!-- WEB-INF/web.xml -->
<context-param>                         <!-- ServletContext: whole app -->
  <param-name>appName</param-name>
  <param-value>ShopApp</param-value>
</context-param>
<servlet>
  <servlet-name>catalog</servlet-name>
  <servlet-class>com.shop.CatalogServlet</servlet-class>
  <init-param>                          <!-- ServletConfig: this servlet only -->
    <param-name>label</param-name>
    <param-value>path prefix</param-value>
  </init-param>
</servlet>
<servlet-mapping>
  <servlet-name>catalog</servlet-name>
  <url-pattern>/catalog/*</url-pattern> <!-- exact | /prefix/* | *.ext | / -->
</servlet-mapping>

<!-- Classic Spring MVC front controller -->
<servlet>
  <servlet-name>dispatcher</servlet-name>
  <servlet-class>org.springframework.web.servlet.DispatcherServlet</servlet-class>
  <load-on-startup>1</load-on-startup>
</servlet>
<servlet-mapping>
  <servlet-name>dispatcher</servlet-name>
  <url-pattern>/</url-pattern>
</servlet-mapping>`,
    note: 'In Spring Boot you write none of this: DispatcherServletAutoConfiguration registers the DispatcherServlet at "/" (spring.mvc.servlet.path changes it), and the embedded Tomcat is created for you. The runnable example registers servlets programmatically only so that it runs as a single file.',
  },
  example: {
    title: 'Printing Tomcat\'s container tree and testing URL-pattern precedence',
    code: `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.apache.catalina.*;
import org.apache.catalina.connector.Connector;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;

public class ArchitectureDemo {
    public static class WhoAmIServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            ServletConfig config = getServletConfig();     // one per servlet declaration
            ServletContext app = getServletContext();      // one per web application
            resp.getWriter().print(config.getServletName()
                    + " [label=" + config.getInitParameter("label") + "]"
                    + " servletPath=" + req.getServletPath()
                    + " pathInfo=" + req.getPathInfo()
                    + " app=" + app.getInitParameter("appName"));
        }
    }

    static void register(Context ctx, String name, String pattern, String label) {
        Wrapper w = Tomcat.addServlet(ctx, name, new WhoAmIServlet());
        w.addInitParameter("label", label);
        ctx.addServletMapping(pattern, name);
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        ctx.addParameter("appName", "ShopApp");             // a context-param

        register(ctx, "exactServlet", "/catalog/list", "exact");
        register(ctx, "prefixServlet", "/catalog/*", "path prefix");
        register(ctx, "extensionServlet", "*.do", "extension");
        register(ctx, "defaultServlet", "/", "default");
        tomcat.start();

        System.out.println("Container tree:");
        Server server = tomcat.getServer();
        Service service = server.findServices()[0];
        Engine engine = (Engine) service.getContainer();
        System.out.println(" Server -> Service '" + service.getName() + "'");
        Connector connector = service.findConnectors()[0];
        System.out.println("   Connector " + connector.getProtocol()
                + ", maxThreads=" + connector.getProperty("maxThreads"));
        System.out.println("   Engine '" + engine.getName() + "'");
        for (Container host : engine.findChildren()) {
            System.out.println("     Host '" + host.getName() + "'");
            for (Container context : host.findChildren()) {
                System.out.println("       Context path '" + context.getName() + "'");
                System.out.println("         Wrappers: " + context.findChildren().length);
            }
        }

        HttpServlet sample = new WhoAmIServlet();
        System.out.println("HttpServlet is a GenericServlet: " + (sample instanceof GenericServlet));
        System.out.println("GenericServlet is a Servlet: " + (sample instanceof Servlet));
        System.out.println("GenericServlet is a ServletConfig: " + (sample instanceof ServletConfig));

        String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
        HttpClient client = HttpClient.newHttpClient();
        String[] paths = {"/catalog/list", "/catalog/list/", "/catalog", "/catalog/x.do",
                          "/report.do", "/about"};
        System.out.println("URL matching:");
        for (String p : paths) {
            HttpResponse<String> r = client.send(HttpRequest.newBuilder(URI.create(base + p)).build(),
                    HttpResponse.BodyHandlers.ofString());
            System.out.println(" " + p + " -> " + r.body());
        }

        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `Container tree:
 Server -> Service 'Tomcat'
   Connector HTTP/1.1, maxThreads=200
   Engine 'Tomcat'
     Host 'localhost'
       Context path ''
         Wrappers: 4
HttpServlet is a GenericServlet: true
GenericServlet is a Servlet: true
GenericServlet is a ServletConfig: true
URL matching:
 /catalog/list -> exactServlet [label=exact] servletPath=/catalog/list pathInfo=null app=ShopApp
 /catalog/list/ -> prefixServlet [label=path prefix] servletPath=/catalog pathInfo=/list/ app=ShopApp
 /catalog -> prefixServlet [label=path prefix] servletPath=/catalog pathInfo=null app=ShopApp
 /catalog/x.do -> prefixServlet [label=path prefix] servletPath=/catalog pathInfo=/x.do app=ShopApp
 /report.do -> extensionServlet [label=extension] servletPath=/report.do pathInfo=null app=ShopApp
 /about -> defaultServlet [label=default] servletPath=/about pathInfo=null app=ShopApp`,
    lineByLine: [
      { lines: '11-22', text: 'One servlet class that reports who handled the request: its servlet name and init parameter (from ServletConfig), the servlet path and path info, and an app-wide parameter (from ServletContext).' },
      { lines: '14-15', text: 'getServletConfig() is per servlet declaration; getServletContext() is per web application. Four declarations below share one ServletContext.' },
      { lines: '24-28', text: 'register() creates a Wrapper (one servlet declaration) with its own init parameter and URL pattern. The same class is declared four times, so Tomcat holds four separate servlet objects, each with its own ServletConfig.' },
      { lines: '35-36', text: 'addContext creates the Context (web app) at the root path. addParameter is a <context-param>, visible to every servlet through ServletContext.' },
      { lines: '38-41', text: 'One mapping of each type: exact, path prefix, extension and default ("/").' },
      { lines: '44-59', text: 'Walks Catalina\'s component tree: Server → Service → Connector + Engine → Host → Context → Wrappers. maxThreads=200 is the connector\'s default worker thread pool size.' },
      { lines: '61-64', text: 'instanceof checks prove the hierarchy: HttpServlet extends GenericServlet, which implements both Servlet and ServletConfig. That is why a servlet can call getInitParameter() directly on itself.' },
      { lines: '68-75', text: 'Six real HTTP requests chosen to test the matching rules. Tomcat\'s log goes to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat is built with one Service, one HTTP connector on a free port, one Engine, the Host "localhost", and one Context at "".',
    'Four Wrappers are added, each mapped with a different pattern type, then Tomcat starts.',
    'main walks the component tree and prints it, then shows the class hierarchy with instanceof.',
    '/catalog/list: an exact mapping exists, so exactServlet wins (servletPath = whole path, pathInfo null).',
    '/catalog/list/: the trailing slash means it is not an exact match. The longest prefix /catalog/* matches, with pathInfo "/list/".',
    '/catalog: "/catalog/*" also matches the bare prefix, giving servletPath "/catalog" and pathInfo null.',
    '/catalog/x.do: prefix matching (rule 2) is checked before extension matching (rule 3), so prefixServlet wins over *.do.',
    '/report.do: no exact or prefix match, so the extension rule picks extensionServlet.',
    '/about: nothing else matches, so the default servlet "/" handles it. In Spring this is where DispatcherServlet sits.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'Tomcat (Catalina) architecture and the path of one request',
    ascii: `┌──────────────────────── Server (one JVM) ─────────────────────────┐
│ ┌────────────────────── Service "Tomcat" ───────────────────────┐ │
│ │  Connector HTTP/1.1 :8080  ── worker thread pool (maxThreads) │ │
│ │        │                                                      │ │
│ │  ┌─────▼──────────────── Engine ───────────────────────────┐  │ │
│ │  │  ┌──────────────── Host "localhost" ─────────────────┐  │  │ │
│ │  │  │  ┌──────────── Context "/shop" (one web app) ──┐  │  │  │ │
│ │  │  │  │  ServletContext (one per app)               │  │  │  │ │
│ │  │  │  │  Wrapper "catalog"  → CatalogServlet        │  │  │  │ │
│ │  │  │  │  Wrapper "dispatcher" → DispatcherServlet   │  │  │  │ │
│ │  │  │  │  (each Wrapper has its own ServletConfig)   │  │  │  │ │
│ │  │  │  └─────────────────────────────────────────────┘  │  │  │ │
│ │  │  └───────────────────────────────────────────────────┘  │  │ │
│ │  └─────────────────────────────────────────────────────────┘  │ │
│ └───────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────┘

Browser ─HTTP─▶ Connector ─▶ worker thread ─▶ map URL (Host→Context→Wrapper)
        ─▶ Filter 1 ─▶ Filter 2 ─▶ ... ─▶ servlet.service() ─▶ doGet/doPost
        ◀────────────── response flows back through the filters ◀──────────

URL matching order (first hit wins):
  1. exact        /catalog/list
  2. longest      /catalog/*
     path prefix
  3. extension    *.do
  4. default      /          ◀── Spring's DispatcherServlet lives here`,
  },
  mistakes: [
    { mistake: 'Mapping a front controller to "/*" instead of "/".', fix: '"/*" is a path-prefix mapping that also catches forwards to JSPs and static files, often causing endless loops or 404s for .jsp views. Map a front controller such as DispatcherServlet to "/", which replaces only the default servlet.' },
    { mistake: 'Writing a pattern like "/catalog/*.do" or "*.do/*".', fix: 'Mixed patterns are not valid servlet URL patterns. Use exactly one form: exact, /prefix/*, *.ext, or /.' },
    { mistake: 'Expecting the extension mapping *.do to win over /api/* for /api/save.do.', fix: 'Path-prefix rules are checked before extension rules. Adjust the mappings or the URL.' },
    { mistake: 'Storing per-servlet settings in ServletContext (or app-wide settings in init-params).', fix: 'Use <init-param>/ServletConfig for one servlet and <context-param>/ServletContext for the whole application.' },
    { mistake: 'Building a WAR with javax.servlet imports and deploying it on Tomcat 10 or 11.', fix: 'Tomcat 10+ implements jakarta.servlet. Migrate the imports (or use Tomcat\'s migration tool) or stay on Tomcat 9.' },
    { mistake: 'Assuming one Tomcat thread per user.', fix: 'Threads are per request in flight, taken from a pool and returned after the response. Long blocking calls hold a thread and can exhaust maxThreads.' },
  ],
  realTimeUsage: [
    'Spring Boot\'s spring-boot-starter-web pulls in tomcat-embed-core; at start-up TomcatServletWebServerFactory builds the same Server → Service → Connector → Engine → Host → Context tree that the example prints, with server.port, server.tomcat.threads.max and similar properties mapped onto it.',
    'DispatcherServlet is a real HttpServlet registered at "/" by DispatcherServletAutoConfiguration. Every @RestController call goes connector → filter chain → DispatcherServlet → HandlerMapping → your method.',
    'Changing spring-boot-starter-web\'s container (excluding spring-boot-starter-tomcat and adding spring-boot-starter-jetty) works because all of them implement the same Servlet API.',
    'Companies with existing app servers still build WARs: they extend SpringBootServletInitializer and deploy to a shared standalone Tomcat, or to app servers such as WildFly or WebSphere Liberty.',
    'Actuator metrics such as tomcat.threads.busy and tomcat.threads.config.max come from the connector\'s thread pool and are watched in production dashboards to spot thread exhaustion.',
  ],
  interview: [
    {
      q: 'What is a servlet container, and what does it do for you?',
      a: 'It is the runtime that implements the Servlet specification, such as Tomcat, Jetty or Undertow. It listens on ports, parses HTTP, manages a thread pool, creates and manages the lifecycle of servlets, filters and listeners, maps URLs to servlets, runs the filter chain, and provides sessions, security hooks and the ServletContext. Your servlet only implements the business logic in doGet/doPost.',
      followUps: ['Name Tomcat\'s main components.', 'Is Tomcat an application server?', 'What does the connector do?'],
    },
    {
      q: 'What is the difference between ServletConfig and ServletContext?',
      a: 'ServletConfig is created per servlet declaration and holds that servlet\'s name and init parameters. ServletContext is created once per web application and is shared by all its servlets, filters and listeners: context parameters, application attributes, resource access, request dispatchers and dynamic registration. Rule of thumb: one servlet → ServletConfig; whole app → ServletContext.',
      followUps: ['How do you get the ServletContext from a servlet?', 'Is a ServletContext attribute thread-safe?', 'What is the Spring equivalent of a ServletContext attribute?'],
    },
    {
      q: 'Explain URL pattern matching for servlets.',
      a: 'There are four kinds: exact (/login), path prefix (/api/*), extension (*.jsp) and default (/). The container tries them in that order: exact match first, then the longest matching path prefix, then extension, then the default servlet. So /api/x.jsp goes to /api/* rather than *.jsp. For prefix matches the servlet path is the prefix and getPathInfo() is the rest; for exact, extension and default matches the path info is null.',
      followUps: ['Why is DispatcherServlet mapped to / and not /*?', 'What does the empty string pattern "" match?'],
    },
    {
      q: 'What is the front controller pattern, and how does Spring implement it?',
      a: 'One central handler receives every request and delegates to specific handlers, so cross-cutting concerns (routing, content negotiation, exception handling, view rendering) live in one place. In Spring MVC this is the DispatcherServlet, mapped to "/". It asks HandlerMappings which @Controller method matches, calls it through a HandlerAdapter (resolving @RequestParam, @RequestBody and so on), and writes the result with message converters or a ViewResolver. Exceptions go to @ControllerAdvice handlers.',
      followUps: ['What is a HandlerMapping?', 'Where do servlet filters run compared with Spring interceptors?', 'Can an app have more than one DispatcherServlet?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which of these is a servlet container?',
      options: ['Apache Tomcat', 'Hibernate', 'Maven', 'JUnit'], answer: 0,
      explanation: 'Tomcat implements the Servlet specification. Jetty and Undertow are other servlet containers.',
      whyWrong: ['', 'Hibernate is a JPA/ORM library.', 'Maven is a build tool.', 'JUnit is a testing framework.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the correct class hierarchy?',
      options: ['HttpServlet → Servlet → GenericServlet', 'Servlet (interface) ← GenericServlet ← HttpServlet', 'GenericServlet extends HttpServlet', 'HttpServlet implements ServletContext'], answer: 1,
      explanation: 'GenericServlet implements Servlet (and ServletConfig); HttpServlet extends GenericServlet and adds HTTP method dispatch.',
      whyWrong: ['The order is reversed.', '', 'It is the other way round.', 'HttpServlet does not implement ServletContext.'],
    },
    {
      difficulty: 'BASIC', question: 'How many ServletContext objects does one web application have?',
      options: ['One per servlet', 'One per request', 'One per user session', 'One per web application'], answer: 3,
      explanation: 'The ServletContext represents the whole web app and is shared by all its components.',
      whyWrong: ['That is ServletConfig.', 'Requests get HttpServletRequest objects.', 'Sessions get HttpSession objects.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Servlets are mapped to "/catalog/list", "/catalog/*", "*.do" and "/". Which one handles /catalog/x.do?',
      options: ['The *.do servlet', 'The /catalog/* servlet', 'The / servlet', 'The /catalog/list servlet'], answer: 1,
      explanation: 'Path-prefix matching is tried before extension matching, so /catalog/* wins. The lesson\'s example prints "prefixServlet" for this URL.',
      whyWrong: ['Extension rules come after prefix rules.', '', 'The default only applies when nothing else matches.', 'That is an exact pattern for a different path.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'With the same four mappings, which servlet handles /catalog/list/ (note the trailing slash), and what is getPathInfo()?',
      options: ['/catalog/list servlet, pathInfo null', '/ servlet, pathInfo "/catalog/list/"', '/catalog/* servlet, pathInfo "/list/"', 'It returns 404'], answer: 2,
      explanation: 'The trailing slash breaks the exact match, so the /catalog/* prefix matches and the rest of the path becomes pathInfo.',
      whyWrong: ['An exact match must be character-for-character.', 'A prefix rule matches before the default.', '', 'The prefix servlet handles it.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'An HttpServlet overrides only doGet. A client sends POST to it. What does the client get?',
      options: ['200 with an empty body', '405 Method Not Allowed', '404 Not Found', 'doGet is called instead'], answer: 1,
      explanation: 'HttpServlet\'s default doPost sends 405 (for HTTP/1.1 requests). Only overridden methods do real work.',
      whyWrong: ['The default implementation reports an error.', '', 'The URL was found; the method is the problem.', 'HttpServlet never falls back to doGet for POST.'],
    },
    {
      difficulty: 'ADVANCED', question: 'In Tomcat\'s Catalina architecture, which component represents ONE web application?',
      options: ['Engine', 'Host', 'Context', 'Wrapper'], answer: 2,
      explanation: 'Server → Service → Engine → Host → Context (a web app, by context path) → Wrapper (a servlet).',
      whyWrong: ['The Engine routes to hosts for the whole service.', 'A Host is a virtual host that can contain many apps.', '', 'A Wrapper wraps one servlet.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Why is Spring\'s DispatcherServlet mapped to "/" rather than "/*"?',
      options: ['"/*" is not a valid pattern', '"/" makes it slower but safer', '"/*" would only match the root URL', '"/" replaces only the default servlet, so exact and extension mappings such as *.jsp still go to their own servlets; "/*" would catch even JSP forwards'], answer: 3,
      explanation: '"/*" is a path-prefix mapping that wins over extension mappings, so a forward to /WEB-INF/views/home.jsp would come back to the DispatcherServlet instead of the JSP servlet.',
      whyWrong: ['"/*" is valid; it just matches too much.', 'Performance is not the reason.', 'That describes the empty-string pattern "".', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a Spring Boot REST app, which statement is true?',
      options: ['Spring Boot replaces the Servlet API with its own HTTP server', 'Each @RestController is registered as its own servlet', 'Requests go embedded Tomcat connector → servlet filters (including Spring Security) → DispatcherServlet → controller method', 'Filters run after the controller method returns, never before'], answer: 2,
      explanation: 'Spring MVC is built on the Servlet API: one DispatcherServlet behind the filter chain, inside embedded Tomcat.',
      whyWrong: ['Spring MVC runs on a servlet container (WebFlux is the non-servlet stack).', 'Controllers are beans called by the single DispatcherServlet.', '', 'Filters run code both before and after the chain continues.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why did Spring Boot 3 force teams to change imports from javax.servlet to jakarta.servlet?',
      options: ['Spring renamed the packages for marketing', 'Java EE moved to the Eclipse Foundation as Jakarta EE, and since Jakarta EE 9 (Servlet 5) the APIs live in jakarta.* because Oracle kept the javax trademark; Boot 3 is built on Jakarta EE 9+ (baseline EE 10)', 'javax.servlet was removed from the JDK in Java 17', 'Tomcat stopped supporting HTTP/1.1'], answer: 1,
      explanation: 'Jakarta EE 9 (2020) did the namespace switch. Boot 3 / Spring 6 require Jakarta EE APIs and run on Tomcat 10.1+.',
      whyWrong: ['It was a trademark/legal reason, not Spring\'s choice.', '', 'javax.servlet was never part of the JDK.', 'HTTP/1.1 is fully supported.'],
    },
  ],
  keyDefinitions: [
    { term: 'Servlet container', meaning: 'Runtime implementing the Servlet spec (Tomcat, Jetty, Undertow): HTTP, threads, lifecycle, mapping, filters, sessions.' },
    { term: 'Catalina', meaning: 'Tomcat\'s servlet container: Server → Service → Connector + Engine → Host → Context → Wrapper.' },
    { term: 'Connector', meaning: 'Accepts connections on a port for a protocol and runs requests on a worker thread pool.' },
    { term: 'ServletConfig', meaning: 'Per servlet declaration: servlet name, init parameters, access to ServletContext.' },
    { term: 'ServletContext', meaning: 'Per web application: context params, app attributes, resources, dispatchers, dynamic registration.' },
    { term: 'URL pattern', meaning: 'exact, /prefix/*, *.ext or /; matched in that order (longest prefix wins).' },
    { term: 'Front controller', meaning: 'One servlet receiving all requests and delegating to handlers; Spring\'s DispatcherServlet.' },
  ],
  importantNotes: [
    'Match order: exact → longest path prefix → extension → default "/".',
    'Prefix match: servletPath = prefix, pathInfo = rest. Default/extension/exact: pathInfo = null.',
    'HttpServlet returns 405 for HTTP methods you did not override.',
    'Thread per request (from a pool), not per user.',
    'Tomcat 10.1 = Servlet 6.0 (Jakarta EE 10); Tomcat 11 = Servlet 6.1 (Jakarta EE 11); Tomcat 9 = javax.servlet 4.0.',
    'Spring Boot: embedded Tomcat + filter chain + one DispatcherServlet at "/".',
  ],
  quickRevision: [
    'Browser → connector thread → filters → servlet → filters → response.',
    'Servlet ← GenericServlet ← HttpServlet.',
    'ServletConfig = one servlet; ServletContext = whole app.',
    'Embedded (JAR, one app per JVM) vs standalone (WARs in webapps, many apps per Tomcat).',
    'javax → jakarta in Servlet 5.0 / Jakarta EE 9 (2020).',
  ],
}
