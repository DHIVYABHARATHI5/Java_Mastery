import type { Lesson } from '../types'

export const servletLifecycle: Lesson = {
  slug: 'm11-servlet-lifecycle',
  javaVersion: 'Jakarta Servlet 6.x (Tomcat 10.1 / 11)',
  readMinutes: 22,
  kidExplanation:
    'Think of a school canteen cook. In the morning the cook arrives once and sets up the kitchen: lights the stove, cuts vegetables, fills water. That is init. Then, all day long, children come one after another and ask for food, and the cook serves each child. That is service, and it happens again and again. In the evening the cook cleans the kitchen and switches off the gas, once. That is destroy. There is only ONE cook for the whole school, so if two children shout at the same time, the same cook handles both. A servlet works exactly like that cook: set up once, serve many times, clean up once.',
  simplerExplanation:
    'A shop shutter: it opens once in the morning (init), many customers come in during the day (service, once per customer), and it closes once at night (destroy). Nobody opens a new shop for every customer. Another example: a ticket counter at a railway station. One counter is opened in the morning, thousands of passengers are served through that same window all day, and the counter is closed at night. Because everyone uses the same window, the clerk must not keep one passenger\'s notes lying on the counter where the next passenger can mix them up. That is why servlets should not keep per-request data in fields.',
  definition:
    'The servlet lifecycle is the fixed sequence of steps a servlet container (such as Tomcat) follows for every servlet declaration: load the class, create exactly one instance, call init(ServletConfig) once, call service(request, response) once per request (HttpServlet.service then dispatches to doGet/doPost/...), and finally call destroy() once when the application is stopped or undeployed. The container, not your code, calls all of these methods. A servlet is created either when the application starts (load-on-startup with a value of 0 or more) or lazily, when the first request for it arrives.',
  why: [
    'Expensive setup (reading configuration, building a cache, looking up a DataSource) belongs in init() so it runs once, not on every request.',
    'Cleanup (closing files, stopping background threads you started) belongs in destroy(), otherwise you leak resources on every redeploy.',
    'Knowing that there is only one instance, used by many threads at the same time, is the key to writing thread-safe web code. This is the most common lifecycle interview question.',
    'load-on-startup decides whether the first user pays the start-up cost (lazy) or the server does it at boot (eager). Spring Boot\'s DispatcherServlet has the same setting.',
    'Spring beans have a very similar lifecycle (constructor, @PostConstruct, use, @PreDestroy). Learning it for servlets makes Spring easier.',
  ],
  realWorld: {
    title: 'A hotel reception desk',
    text: 'The hotel opens the reception desk once when the hotel starts the day (init): computers are switched on, keys are arranged. Every guest who walks in is served at that same desk (service), and several receptionists (threads) may use the same desk and the same key rack at the same time. At closing time the desk is shut down once (destroy). If the receptionists kept a single sticky note on the desk saying "current guest name", two receptionists would overwrite each other\'s note. Each receptionist must keep the guest name in their own hand (a local variable), not on the shared desk (an instance field).',
  },
  internal: [
    'Loading: when the web app (the Context) starts, Tomcat reads the servlet declarations (web.xml, @WebServlet annotations, or programmatic registrations). Each declaration becomes a Wrapper, Tomcat\'s container for one servlet.',
    'Instantiation: the Wrapper loads the class through the web application\'s class loader and calls its public no-argument constructor by reflection. There is ONE instance per servlet declaration. (If you declare the same class twice under two names, you get two instances, one per declaration.)',
    'When: if load-on-startup is 0 or higher, this happens during application start-up, lowest number first. If it is missing or negative (the default), it happens on the first request that maps to the servlet.',
    'Initialisation: the container calls init(ServletConfig) exactly once, before any request is served. GenericServlet.init(ServletConfig) stores the config and then calls the no-argument init(), which is the convenient method to override. If init throws an exception (for example UnavailableException), the servlet is not put into service.',
    'Service: for every request, a thread from the connector\'s thread pool calls service(ServletRequest, ServletResponse). HttpServlet casts to the HTTP types and dispatches by method: GET → doGet, POST → doPost, PUT → doPut, DELETE → doDelete, and so on. Many threads can be inside service() of the same instance at the same moment.',
    'Destruction: when the app is stopped, redeployed or Tomcat shuts down, the container waits for in-flight requests to finish (within a timeout), calls destroy() once, and drops the reference so the instance can be garbage collected. The order in which different servlets are destroyed is not something you should rely on.',
    'History: Servlet 2.x had the SingleThreadModel marker interface, which asked the container to let only one thread at a time into an instance (often by pooling instances). It did not really make code thread-safe (sessions and static fields were still shared), was deprecated in Servlet 2.4 and removed completely in Servlet 6.0 (Jakarta EE 10).',
    'Namespace: since Servlet 5.0 (Jakarta EE 9, 2020) the API lives in jakarta.servlet.*. Before that it was javax.servlet.*. The rename happened because Oracle moved Java EE to the Eclipse Foundation in 2017–2019 (as Jakarta EE) but kept the javax trademark. Tomcat 10+ uses jakarta.*, Tomcat 9 still uses javax.*.',
  ],
  syntax: {
    code: `// ---- How you'd write it in a WAR deployed to Tomcat (annotation style) ----
@WebServlet(
    urlPatterns = "/greet",
    loadOnStartup = 1,                                     // eager: created when the app starts
    initParams = @WebInitParam(name = "greeting", value = "Welcome"))
public class GreetingServlet extends HttpServlet {

    private String greeting;                               // read-only after init: safe

    @Override
    public void init() throws ServletException {           // called ONCE
        greeting = getInitParameter("greeting");
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {                            // called once PER REQUEST
        String name = req.getParameter("name");            // local: one copy per thread
        resp.getWriter().print(greeting + ", " + name);
    }

    @Override
    public void destroy() {                                // called ONCE at shutdown
        // close resources you opened in init()
    }
}

// ---- The same declaration in WEB-INF/web.xml ----
// <servlet>
//   <servlet-name>greet</servlet-name>
//   <servlet-class>com.shop.GreetingServlet</servlet-class>
//   <init-param>
//     <param-name>greeting</param-name>
//     <param-value>Welcome</param-value>
//   </init-param>
//   <load-on-startup>1</load-on-startup>
// </servlet>
// <servlet-mapping>
//   <servlet-name>greet</servlet-name>
//   <url-pattern>/greet</url-pattern>
// </servlet-mapping>

// ---- Spring Boot: the same knob for DispatcherServlet ----
// application.properties
// spring.mvc.servlet.load-on-startup=1`,
    note: 'Override init() (no arguments) rather than init(ServletConfig). If you do override init(ServletConfig), call super.init(config) first, or getServletConfig() and getInitParameter() will not work. The runnable example below registers servlets programmatically only so that it runs as a single file; in a real WAR you would use the annotation or web.xml shown here.',
  },
  example: {
    title: 'Watching init, service and destroy happen on a real embedded Tomcat',
    code: `import jakarta.servlet.ServletConfig;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.Wrapper;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class LifecycleDemo {
    static final List<String> EVENTS = Collections.synchronizedList(new ArrayList<>());

    public static class GreetingServlet extends HttpServlet {
        private String greeting;                          // set once in init: safe to share
        private final AtomicInteger hits = new AtomicInteger();  // shared by all threads

        public GreetingServlet() {
            EVENTS.add("GreetingServlet: constructor");
        }

        @Override
        public void init(ServletConfig config) throws ServletException {
            super.init(config);                           // keep the config for getServletConfig()
            greeting = config.getInitParameter("greeting");
            EVENTS.add("GreetingServlet: init (greeting=" + greeting + ")");
        }

        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            int n = hits.incrementAndGet();
            String name = req.getParameter("name");       // local variable: one per request
            if (name != null) EVENTS.add("GreetingServlet: service #" + n);
            resp.getWriter().print(name == null ? "" : greeting + ", " + name);
        }

        @Override
        public void destroy() {
            EVENTS.add("GreetingServlet: destroy (total hits=" + hits.get() + ")");
        }
    }

    public static class ReportServlet extends HttpServlet {
        public ReportServlet() {
            EVENTS.add("ReportServlet: constructor");
        }

        @Override
        public void init() {                     // no-arg init(): GenericServlet kept the config
            EVENTS.add("ReportServlet: init (lazy, on first request)");
        }

        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            EVENTS.add("ReportServlet: service");
            resp.getWriter().print("report ready");
        }

        @Override
        public void destroy() {
            EVENTS.add("ReportServlet: destroy");
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);

        Wrapper greet = Tomcat.addServlet(ctx, "greet", GreetingServlet.class.getName());
        greet.addInitParameter("greeting", "Welcome");
        greet.setLoadOnStartup(1);                        // create + init while Tomcat starts
        ctx.addServletMapping("/greet", "greet");

        Tomcat.addServlet(ctx, "report", ReportServlet.class.getName());  // lazy (default)
        ctx.addServletMapping("/report", "report");

        tomcat.start();
        EVENTS.add("--- Tomcat started ---");
        String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
        HttpClient client = HttpClient.newHttpClient();

        System.out.println(get(client, base + "/greet?name=Asha"));
        System.out.println(get(client, base + "/greet?name=Ravi"));
        System.out.println(get(client, base + "/report"));
        System.out.println(get(client, base + "/report"));

        ExecutorService pool = Executors.newFixedThreadPool(8);
        List<Callable<String>> calls = new ArrayList<>();
        for (int i = 0; i < 50; i++) calls.add(() -> get(client, base + "/greet"));
        pool.invokeAll(calls);
        pool.shutdown();
        System.out.println("50 parallel requests sent to the SAME servlet instance");

        EVENTS.add("--- Tomcat stopping ---");
        tomcat.stop();
        tomcat.destroy();

        System.out.println("Lifecycle events:");
        EVENTS.forEach(e -> System.out.println("  " + e));
    }

    static String get(HttpClient client, String url) throws Exception {
        return client.send(HttpRequest.newBuilder(URI.create(url)).build(),
                HttpResponse.BodyHandlers.ofString()).body();
    }
}`,
    output: `Welcome, Asha
Welcome, Ravi
report ready
report ready
50 parallel requests sent to the SAME servlet instance
Lifecycle events:
  GreetingServlet: constructor
  GreetingServlet: init (greeting=Welcome)
  --- Tomcat started ---
  GreetingServlet: service #1
  GreetingServlet: service #2
  ReportServlet: constructor
  ReportServlet: init (lazy, on first request)
  ReportServlet: service
  ReportServlet: service
  --- Tomcat stopping ---
  ReportServlet: destroy
  GreetingServlet: destroy (total hits=52)`,
    lineByLine: [
      { lines: '15', text: 'A thread-safe list where every lifecycle method writes a line. main prints it only after Tomcat has stopped, so the output is in a fixed order and nothing is printed from Tomcat\'s threads.' },
      { lines: '17-19', text: 'GreetingServlet has two instance fields. greeting is written once in init and only read afterwards, so sharing it is safe. hits is changed by every request, so it is an AtomicInteger: a plain int++ from many threads would lose updates.' },
      { lines: '21-23', text: 'A public no-arg constructor. Tomcat calls it by reflection. It is logged to prove the container creates the object only once.' },
      { lines: '25-30', text: 'init(ServletConfig) runs once. super.init(config) stores the config inside GenericServlet; then the init parameter "greeting" is read.' },
      { lines: '32-38', text: 'doGet runs once per request, possibly on many threads at once. name is a local variable, so each thread has its own copy. Requests without a name (the 50 parallel ones) only increase the counter and are not logged, which keeps the log short.' },
      { lines: '40-43', text: 'destroy() runs once when Tomcat stops. It prints the final hit count: 2 named requests + 50 parallel requests = 52.' },
      { lines: '46-66', text: 'ReportServlet overrides the no-arg init(). GenericServlet.init(ServletConfig) calls it after saving the config. It has no load-on-startup, so it is lazy.' },
      { lines: '75-78', text: 'Tomcat.addServlet with a class NAME (not an object), so Tomcat itself instantiates the servlet, exactly like it would from web.xml. addInitParameter is an <init-param>, setLoadOnStartup(1) is <load-on-startup>1</load-on-startup>.' },
      { lines: '80-81', text: 'ReportServlet is registered without load-on-startup, so Tomcat waits for the first request to /report.' },
      { lines: '83-84', text: 'tomcat.start() starts the connector and the context. GreetingServlet is constructed and initialised during this call, so its two events appear before "Tomcat started".' },
      { lines: '88-91', text: 'Four real HTTP requests. Each body is printed by main. The first /report request triggers ReportServlet\'s constructor and init, the second reuses the same instance.' },
      { lines: '93-98', text: 'invokeAll sends 50 requests from 8 client threads and waits for all of them to finish. On the server, Tomcat\'s worker threads all run doGet on the one GreetingServlet instance.' },
      { lines: '100-102', text: 'tomcat.stop() stops the context, which calls destroy() on every servlet that was initialised. Tomcat logs to stderr; the output shown is stdout only.' },
      { lines: '104-105', text: 'Prints the recorded events. The order is identical on every run because each event happens before the next request is sent, and all destroy() calls finish inside tomcat.stop().' },
    ],
  },
  execution: [
    'main builds an embedded Tomcat on a free port, with one Context (web app) at the root path "".',
    'Two servlet declarations are added. "greet" has load-on-startup 1 and an init parameter; "report" has neither.',
    'tomcat.start(): the Context starts and loads every servlet with load-on-startup ≥ 0. Tomcat creates GreetingServlet (constructor) and calls init(config) once. ReportServlet is not touched yet.',
    'GET /greet?name=Asha: a connector thread maps the URL to "greet" and calls service() → doGet(). hits becomes 1. Response "Welcome, Asha".',
    'GET /greet?name=Ravi: same instance, hits becomes 2. No new constructor, no new init.',
    'GET /report: the "report" Wrapper sees it has no instance yet, so it constructs ReportServlet, calls init(), and then service(). Response "report ready".',
    'GET /report again: only service() runs.',
    '50 parallel GET /greet: Tomcat uses several worker threads at the same time, all inside the same doGet. AtomicInteger makes the count exactly 52.',
    'tomcat.stop(): the Context stops. Each initialised servlet gets destroy() exactly once. Then main prints the recorded event list.',
  ],
  diagram: {
    title: 'Servlet lifecycle state diagram',
    ascii: `                    app starts (load-on-startup >= 0)
                    OR first request (lazy, default)
                                │
                                ▼
   ┌───────────────┐   Class.forName +   ┌─────────────────┐
   │  NOT LOADED   │ ──────────────────▶ │  INSTANTIATED   │  constructor runs ONCE
   └───────────────┘   new (reflection)  └────────┬────────┘  (one object per declaration)
                                                  │ init(ServletConfig)  ONCE
                                                  ▼
                     init throws ┌──────────────────────────────┐
              ┌───────────────── │            READY             │◀──┐
              ▼                  │  service() once per request  │   │ next request
   ┌─────────────────────┐       │  → doGet / doPost / doPut .. │───┘ (many threads
   │ UNAVAILABLE (never  │       └──────────────┬───────────────┘      at the same time)
   │ serves requests)    │                      │ app stop / undeploy / shutdown
   └─────────────────────┘                      ▼
                                 ┌──────────────────────────────┐
                                 │  destroy()  ONCE             │
                                 │  (after in-flight requests)  │
                                 └──────────────┬───────────────┘
                                                ▼
                                       eligible for GC

   Thread view of the READY state:
     worker-1 ──▶ doGet(reqA) ─┐
     worker-2 ──▶ doGet(reqB) ─┼──▶ ONE GreetingServlet object (fields are SHARED)
     worker-3 ──▶ doGet(reqC) ─┘    locals live on each thread's own stack`,
  },
  mistakes: [
    { mistake: 'Storing request data in an instance field, e.g. "private String currentUser;" set in doGet and read later in the same method.', fix: 'Two requests running at the same time overwrite each other\'s value, so user A can see user B\'s data. Keep per-request data in local variables, request attributes, or the session.' },
    { mistake: 'Using a plain int counter field with count++ in doGet.', fix: 'count++ is read-modify-write and loses updates under load. Use AtomicInteger/LongAdder, or better, keep counters in a metrics library (Micrometer in Spring Boot).' },
    { mistake: 'Overriding init(ServletConfig config) without calling super.init(config).', fix: 'getServletConfig() then returns null and getInitParameter() throws a NullPointerException. Override the no-arg init() instead, or call super.init(config) first.' },
    { mistake: 'Making doGet synchronized to "fix" thread safety.', fix: 'That makes the server handle only one request at a time for that servlet. Remove shared mutable state instead, or protect only the small critical section.' },
    { mistake: 'Doing slow work (loading a big file, calling a remote service) in a lazily loaded servlet\'s init().', fix: 'The first unlucky user waits for it. Use load-on-startup so it happens during deployment, or move it to a ServletContextListener.' },
    { mistake: 'Calling destroy() yourself to "reset" a servlet.', fix: 'destroy() is a callback for the container. Calling it does not remove the servlet or stop requests; it only runs your cleanup code at the wrong time.' },
    { mistake: 'Implementing SingleThreadModel from an old tutorial.', fix: 'It was deprecated in Servlet 2.4 and removed in Servlet 6.0, so it does not compile against jakarta.servlet 6. Write stateless servlets.' },
  ],
  realTimeUsage: [
    'Spring Boot registers one DispatcherServlet bean. By default it is initialised lazily on the first request (you can see "Initializing Servlet \'dispatcherServlet\'" in the log at that moment); spring.mvc.servlet.load-on-startup=1 makes it initialise at start-up.',
    'Spring @Controller and @Service beans are singletons by default, so they follow the same rule as servlets: one instance, many threads, no per-request state in fields. Injected dependencies (final fields set in the constructor) are fine, because they are read-only after start-up.',
    'Spring\'s FrameworkServlet.initServletBean() (called from HttpServletBean.init()) creates or wires the WebApplicationContext; its destroy() closes that context if the servlet created it. This is the servlet lifecycle driving the Spring lifecycle.',
    'In classic WAR deployments, teams used load-on-startup to warm caches or check database connectivity at deploy time, so a broken configuration fails the deployment instead of the first user request.',
    'Graceful shutdown in Spring Boot (server.shutdown=graceful) lets in-flight requests finish before the servlet container destroys servlets, which matters for rolling deployments on Kubernetes.',
  ],
  interview: [
    {
      q: 'Explain the servlet lifecycle.',
      a: 'The container loads the servlet class and creates one instance per servlet declaration, either at application start-up (load-on-startup ≥ 0) or on the first request. It calls init(ServletConfig) once. For every request it calls service(), which in HttpServlet dispatches to doGet/doPost/etc. When the application stops, it calls destroy() once and the instance becomes eligible for garbage collection. All these methods are called by the container, never by your code.',
      followUps: ['Which methods are called once and which are called many times?', 'What happens if init() throws an exception?', 'Can you call destroy() yourself, and what would happen?'],
    },
    {
      q: 'Is a servlet thread-safe? How many instances exist?',
      a: 'By default there is one instance per servlet declaration, and the container calls service() on it from many threads at the same time. So the servlet is not automatically thread-safe: instance and static fields are shared by all requests. Local variables and the request/response objects are per request and safe. The fix is to keep servlets stateless; if shared state is unavoidable, use thread-safe types (AtomicInteger, ConcurrentHashMap) or minimal synchronized blocks.',
      followUps: ['What was SingleThreadModel and why was it removed?', 'Is the HttpSession thread-safe?', 'How does the same rule apply to Spring singleton beans?'],
    },
    {
      q: 'What is load-on-startup?',
      a: 'It is a servlet setting (web.xml <load-on-startup>, @WebServlet(loadOnStartup = n), or Wrapper.setLoadOnStartup in embedded Tomcat). A value of 0 or more tells the container to instantiate and initialise the servlet while the application starts, smaller numbers first. A negative value or no value means lazy loading on the first request. Eager loading moves the start-up cost and any configuration errors to deployment time.',
      followUps: ['Does Spring Boot\'s DispatcherServlet load eagerly by default?', 'If two servlets have the same value, which one loads first?'],
    },
    {
      q: 'What is the difference between init(ServletConfig) and init()?',
      a: 'The container only calls init(ServletConfig). GenericServlet implements it by saving the config in a field and then calling the no-arg init(). Overriding init() is the recommended hook because the config is already saved. If you override init(ServletConfig) you must call super.init(config), otherwise getServletConfig(), getInitParameter() and getServletContext() will not work.',
      followUps: ['Where do init parameters come from?', 'Is a servlet\'s constructor a good place for initialisation?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'How many times is init() called for one servlet declaration during the life of an application?',
      options: ['Once per request', 'Once', 'Once per user session', 'Once per thread'], answer: 1,
      explanation: 'init is called exactly once, after the instance is created and before the first request is served.',
      whyWrong: ['That describes service().', '', 'Sessions do not affect servlet initialisation.', 'Threads share the one initialised instance.'],
    },
    {
      difficulty: 'BASIC', question: 'Which method does the container call for every incoming request?',
      options: ['init()', 'destroy()', 'service()', 'finalize()'], answer: 2,
      explanation: 'service() is called per request; HttpServlet.service() then calls doGet, doPost and so on.',
      whyWrong: ['init runs once.', 'destroy runs once at shutdown.', '', 'finalize is a deprecated Object method, unrelated to servlets.'],
    },
    {
      difficulty: 'BASIC', question: 'By default (no load-on-startup), when is a servlet instance created?',
      options: ['When the first request for it arrives', 'When the JVM starts', 'When the class is compiled', 'On every request'], answer: 0,
      explanation: 'Without load-on-startup (or with a negative value) the container loads the servlet lazily on its first request.',
      whyWrong: ['', 'The JVM starting does not load web components.', 'Compilation has nothing to do with the container.', 'The single instance is reused for all requests.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'GreetingServlet is mapped to /hi with load-on-startup 1. Three requests are sent to /hi, then Tomcat is stopped. What does the log contain?',
      code: `public class GreetingServlet extends HttpServlet {
    public void init()    { log.add("init"); }
    protected void doGet(HttpServletRequest q, HttpServletResponse r) { log.add("get"); }
    public void destroy() { log.add("destroy"); }
}`,
      options: ['init get init get init get destroy', 'init get get get destroy destroy destroy', 'get get get', 'init get get get destroy'], answer: 3,
      explanation: 'One instance: init once, doGet three times, destroy once. This is exactly what the lesson\'s runnable example shows.',
      whyWrong: ['init is not repeated per request.', 'destroy is called once, not per request.', 'init and destroy are always called by the container.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is wrong with this servlet?',
      code: `public class ProfileServlet extends HttpServlet {
    private String userId;
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        userId = req.getParameter("id");
        Profile p = profileService.load(userId);
        resp.getWriter().print(p.getName());
    }
}`,
      options: ['Nothing, each request gets its own servlet object', 'userId is shared by all concurrent requests, so one user can get another user\'s profile', 'getParameter cannot be called inside doGet', 'It will not compile because userId is not final'], answer: 1,
      explanation: 'There is one servlet instance. Two threads can write userId at the same time, and the second write wins for both. Make it a local variable.',
      whyWrong: ['One instance serves all requests.', '', 'getParameter is meant to be called in doGet.', 'Non-final fields compile fine; the bug is at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A developer overrides init(ServletConfig config) but forgets super.init(config). What happens when doGet calls getInitParameter("x")?',
      options: ['It returns the value normally', 'It returns an empty string', 'A NullPointerException is thrown, because GenericServlet never stored the config', 'The container refuses to deploy the app'], answer: 2,
      explanation: 'GenericServlet.getInitParameter delegates to the stored ServletConfig, which is null if super.init(config) was not called. Tomcat 11 throws a NullPointerException here.',
      whyWrong: ['The stored config is missing.', 'There is no empty-string fallback.', '', 'Deployment succeeds; the failure is at request time.'],
    },
    {
      difficulty: 'ADVANCED', question: 'The same class is declared twice in web.xml, as servlet "a" (mapped to /a) and servlet "b" (mapped to /b). How many instances does the container create (no SingleThreadModel)?',
      options: ['1, servlets are always singletons per class', '2, one per servlet declaration', 'One per request', 'It is a deployment error'], answer: 1,
      explanation: 'The rule is one instance per servlet declaration (per <servlet> element / registration), not per class. Each also gets its own ServletConfig.',
      whyWrong: ['The unit is the declaration, not the class.', '', 'Instances are reused across requests.', 'Declaring a class twice under different names is allowed.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about SingleThreadModel is true for Jakarta Servlet 6?',
      options: ['It is the recommended way to make servlets thread-safe', 'It is still there but deprecated', 'It was removed; code that implements it does not compile against jakarta.servlet 6', 'It was renamed to jakarta.servlet.ThreadSafe'], answer: 2,
      explanation: 'SingleThreadModel was deprecated in Servlet 2.4 and removed in Servlet 6.0 (Jakarta EE 10). It never truly guaranteed thread safety anyway.',
      whyWrong: ['It was never a real fix and is gone now.', 'Deprecated since 2.4, but removed in 6.0.', '', 'No such replacement interface exists.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A Spring @RestController has a field "private List<String> errors = new ArrayList<>();" that each request clears and fills. Users report seeing other users\' errors. Why?',
      options: ['Spring creates a new controller per request, so it must be a JSON bug', 'Controllers are singletons used by many request threads at once, just like servlets, so the field is shared', 'ArrayList cannot be used in Spring', 'The @RestController annotation makes fields static'], answer: 1,
      explanation: 'The default scope is singleton. DispatcherServlet calls the same controller object from every Tomcat worker thread. Keep request data in locals or method parameters.',
      whyWrong: ['The default scope is singleton, not request.', '', 'ArrayList is fine as a local variable.', 'Fields are not made static; they are shared because the object is shared.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why might a team set spring.mvc.servlet.load-on-startup=1 in production?',
      options: ['So the DispatcherServlet initialises at start-up and the first real user request is not slowed down', 'To allow more than one DispatcherServlet instance', 'To make controllers thread-safe', 'To turn off lazy loading of JPA entities'], answer: 0,
      explanation: 'Without it, DispatcherServlet\'s init (building handler mappings and so on) runs on the first request. Eager loading moves that work to start-up, before the readiness probe passes.',
      whyWrong: ['', 'It still creates one instance.', 'Loading time does not affect thread safety.', 'JPA lazy loading is unrelated.'],
    },
  ],
  keyDefinitions: [
    { term: 'Servlet lifecycle', meaning: 'Load → instantiate (one per declaration) → init once → service per request → destroy once.' },
    { term: 'init(ServletConfig)', meaning: 'Called once by the container before the first request. GenericServlet saves the config and calls init().' },
    { term: 'service()', meaning: 'Called once per request, on a container worker thread. HttpServlet dispatches to doGet/doPost/...' },
    { term: 'destroy()', meaning: 'Called once when the app stops, after in-flight requests finish. Release resources here.' },
    { term: 'load-on-startup', meaning: 'Value ≥ 0: create and init at app start (lower first). Missing/negative: lazy, on first request.' },
    { term: 'Init parameter', meaning: 'Per-servlet configuration (<init-param>, @WebInitParam) read through ServletConfig.getInitParameter.' },
    { term: 'SingleThreadModel', meaning: 'Old marker interface asking for one thread per instance. Deprecated in 2.4, removed in Servlet 6.0.' },
  ],
  importantNotes: [
    'One instance per servlet declaration, shared by all request threads: instance fields are NOT thread-safe.',
    'Safe: local variables, request/response objects, final fields set in init. Unsafe: mutable instance or static fields.',
    'Override init() (no-arg). If you override init(ServletConfig), call super.init(config) first.',
    'destroy() is called by the container only; it is not a way to remove a servlet.',
    'In embedded Tomcat 11, stopping Tomcat calls destroy() on every servlet that was initialised; a lazy servlet that was never requested is never initialised and never destroyed.',
    'Jakarta Servlet 5+ uses jakarta.servlet.*; javax.servlet.* code must be migrated to run on Tomcat 10+.',
  ],
  quickRevision: [
    'Constructor (once) → init (once) → service (per request, many threads) → destroy (once).',
    'Lazy by default; load-on-startup ≥ 0 makes it eager.',
    'Stateless servlets; use AtomicInteger/ConcurrentHashMap for unavoidable shared state.',
    'SingleThreadModel: removed in Servlet 6.0.',
    'Spring singletons (controllers, services) follow the same thread-safety rule as servlets.',
  ],
}
