import type { Lesson } from '../types'

export const listeners: Lesson = {
  slug: 'm11-listeners',
  javaVersion: 'Jakarta Servlet 6.x (Tomcat 10.1 / 11)',
  readMinutes: 21,
  kidExplanation:
    'Imagine a school with a bell. When the morning bell rings, the watchman opens the gates and the cook lights the stove. When the evening bell rings, they lock up and switch everything off. Nobody tells the watchman each time; he just LISTENS for the bell. There is also a class monitor who listens for the classroom door: every time a new student walks in, she adds one to the count on the board, and when someone leaves she subtracts one. Servlet listeners are these helpers. They wait for something to happen in the web app (app starting, app stopping, a new visitor arriving) and then do their job automatically.',
  simplerExplanation:
    'A doorbell: you do not stand at the door all day; when someone presses the bell, you go and open it. A listener is code that the server "rings" when an event happens. Another example: a shop\'s automatic lights. When the shop opens in the morning they switch on; when it closes they switch off; and a motion sensor counts every customer who walks in. The shop opening and closing is the ServletContext event, the customer counter is the HttpSession event.',
  definition:
    'A servlet listener is a class implementing one of the jakarta.servlet event listener interfaces. The container calls it when a lifecycle or attribute event happens: ServletContextListener (the web app starts or stops), HttpSessionListener (a session is created or destroyed), ServletRequestListener (a request starts or ends), and attribute listeners (ServletContextAttributeListener, HttpSessionAttributeListener, ServletRequestAttributeListener) for attributes being added, replaced or removed. Listeners are registered with @WebListener, a <listener> element in web.xml, or ServletContext.addListener, and there is one instance per registration.',
  why: [
    'Application-wide setup and teardown (creating a connection pool, starting a scheduler, loading configuration, and closing them all again) needs a hook that runs before the first request and after the last one. ServletContextListener is that hook.',
    'Counting active users, auditing logins/logouts, or cleaning up per-user resources needs to know when sessions are created and destroyed.',
    'Classic Spring MVC applications are started by a listener: ContextLoaderListener builds the root Spring ApplicationContext when the web app starts.',
    'Knowing the exact order of events (context listeners before servlets, destruction in reverse) prevents bugs where a servlet uses a resource that is not created yet or already closed.',
    'It is a common interview topic: "How would you count online users?" or "Where would you initialise something once for the whole app?".',
  ],
  realWorld: {
    title: 'A shopping mall',
    text: 'When the mall opens, the facilities manager switches on escalators, air conditioning and the payment network (contextInitialized). When the mall closes, he switches them off in the reverse order, so the payment network is the last thing to go (contextDestroyed). At the entrance, a counter clicks every time a customer gets a shopping-trolley token (sessionCreated) and clicks back when the token is returned or expires (sessionDestroyed). A security camera notes every person passing a door (requestInitialized/requestDestroyed). A store clerk logs every time an item is put into or taken out of a trolley (session attribute added/replaced/removed).',
  },
  internal: [
    'At start-up the Context collects listeners from web.xml, @WebListener classes (when annotation scanning is on), ServletContainerInitializers, and programmatic registration, creates one instance of each, and stores them in declaration order.',
    'Start-up order defined by the spec: all ServletContextListeners get contextInitialized, in declaration order, BEFORE any filter or servlet is initialised. Then filters are initialised, then servlets with load-on-startup. So a listener is the safe place to create something that servlets need in their init().',
    'Shutdown order: servlets and filters are destroyed first, then ServletContextListeners get contextDestroyed in REVERSE declaration order. The example shows the 2nd listener being called before the 1st, like closing nested resources.',
    'HttpSessionListener.sessionCreated fires when a session is actually created, i.e. on the first request.getSession() (or getSession(true)). Simply visiting a page does not create a session; request.getSession(false) never creates one.',
    'HttpSessionListener.sessionDestroyed fires when a session is invalidated (session.invalidate()) or times out (default 30 minutes in Tomcat and Spring Boot). It is called before the session\'s attributes are removed, so the listener can still read them; the attribute-removed events come right after it, as the example output shows.',
    'Shutdown and sessions: what happens to still-active sessions depends on the session manager. In the embedded Tomcat 11.0.27 used for this lesson (StandardManager, no persistence file configured, which is the default here), stopping Tomcat expired the open session and fired sessionDestroyed. With session persistence enabled (StandardManager pathname set, e.g. SESSIONS.ser, or a PersistentManager) Tomcat saves the sessions instead and sessionDestroyed was NOT fired at stop. So never rely on sessionDestroyed for critical work at shutdown.',
    'ServletRequestListener fires at the start and end of every request in the application, on the request thread. Keep it very cheap; Spring\'s RequestContextListener uses it to expose the current request to request-scoped beans.',
    'Attribute listeners receive an event object: getName() and getValue(). For attributeReplaced, getValue() returns the OLD value (the new one is read from the context/session). Related per-object interfaces: HttpSessionBindingListener (the attribute value itself is told when it is bound/unbound) and HttpSessionActivationListener (session passivation/activation when moved between JVMs), plus HttpSessionIdListener (session ID changed, e.g. after login to prevent session fixation).',
    'Listeners are shared singletons called from many threads (every request thread for request/session events). Use thread-safe types such as AtomicInteger for counters.',
  ],
  syntax: {
    code: `// ---- How you'd write it in a WAR deployed to Tomcat (annotation style) ----
@WebListener
public class AppStartupListener implements ServletContextListener {
    @Override
    public void contextInitialized(ServletContextEvent sce) {      // app start, once
        ServletContext ctx = sce.getServletContext();
        ctx.setAttribute("pool", createPool(ctx.getInitParameter("jdbcUrl")));
    }
    @Override
    public void contextDestroyed(ServletContextEvent sce) {        // app stop, once
        ((AutoCloseable) sce.getServletContext().getAttribute("pool")).close();
    }
}

@WebListener
public class SessionCounter implements HttpSessionListener {
    private static final AtomicInteger ACTIVE = new AtomicInteger();
    public void sessionCreated(HttpSessionEvent se)   { ACTIVE.incrementAndGet(); }
    public void sessionDestroyed(HttpSessionEvent se) { ACTIVE.decrementAndGet(); }
}

<!-- WEB-INF/web.xml : listeners are called in this order at start-up -->
<listener>
  <listener-class>com.shop.AppStartupListener</listener-class>
</listener>
<listener>
  <listener-class>com.shop.SessionCounter</listener-class>
</listener>
<session-config>
  <session-timeout>30</session-timeout>      <!-- minutes -->
</session-config>

<!-- Classic (pre-Boot) Spring MVC: the root ApplicationContext is started by a listener -->
<context-param>
  <param-name>contextConfigLocation</param-name>
  <param-value>/WEB-INF/applicationContext.xml</param-value>
</context-param>
<listener>
  <listener-class>org.springframework.web.context.ContextLoaderListener</listener-class>
</listener>

// Programmatic (e.g. inside a ServletContainerInitializer):
servletContext.addListener(SessionCounter.class);

// ---- Spring Boot: the modern counterparts ----
@Component
class StartupTasks {
    @EventListener(ApplicationReadyEvent.class)     // app fully started, ready for traffic
    void ready() { /* warm caches */ }

    @EventListener(ContextClosedEvent.class)        // app shutting down
    void closing() { /* flush buffers */ }
}
// A @Component that implements HttpSessionListener (or any servlet listener type) is
// registered with the embedded Tomcat automatically; ServletListenerRegistrationBean
// and @WebListener + @ServletComponentScan also work.`,
    note: 'The runnable example registers its listeners with Context.addApplicationListener (embedded Tomcat\'s programmatic equivalent of <listener>) only so that it runs as a single file.',
  },
  example: {
    title: 'Recording listener events on a real embedded Tomcat, from start-up to shutdown',
    code: `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ListenerDemo {
    static final List<String> EVENTS = Collections.synchronizedList(new ArrayList<>());

    public static class AppStartupListener implements ServletContextListener {
        @Override
        public void contextInitialized(ServletContextEvent sce) {
            EVENTS.add("contextInitialized (1st listener): creating connection pool");
            sce.getServletContext().setAttribute("pool", "FakeConnectionPool(size=5)");
        }

        @Override
        public void contextDestroyed(ServletContextEvent sce) {
            Object pool = sce.getServletContext().getAttribute("pool");
            EVENTS.add("contextDestroyed (1st listener): closing " + pool);
        }
    }

    public static class CacheWarmupListener implements ServletContextListener {
        @Override
        public void contextInitialized(ServletContextEvent sce) {
            EVENTS.add("contextInitialized (2nd listener): warming cache");
        }

        @Override
        public void contextDestroyed(ServletContextEvent sce) {
            EVENTS.add("contextDestroyed (2nd listener): clearing cache");
        }
    }

    public static class SessionCounter implements HttpSessionListener {
        static final AtomicInteger ACTIVE = new AtomicInteger();

        @Override
        public void sessionCreated(HttpSessionEvent se) {
            EVENTS.add("sessionCreated: active=" + ACTIVE.incrementAndGet());
        }

        @Override
        public void sessionDestroyed(HttpSessionEvent se) {
            EVENTS.add("sessionDestroyed: active=" + ACTIVE.decrementAndGet());
        }
    }

    public static class RequestTracker implements ServletRequestListener {
        @Override
        public void requestInitialized(ServletRequestEvent sre) {
            EVENTS.add("requestInitialized: "
                    + ((HttpServletRequest) sre.getServletRequest()).getRequestURI());
        }

        @Override
        public void requestDestroyed(ServletRequestEvent sre) {
            EVENTS.add("requestDestroyed");
        }
    }

    public static class AttributeAuditor
            implements ServletContextAttributeListener, HttpSessionAttributeListener {
        @Override
        public void attributeAdded(ServletContextAttributeEvent e) {
            EVENTS.add("context attributeAdded: " + e.getName());
        }

        @Override
        public void attributeAdded(HttpSessionBindingEvent e) {
            EVENTS.add("session attributeAdded: " + e.getName() + "=" + e.getValue());
        }

        @Override
        public void attributeReplaced(HttpSessionBindingEvent e) {
            EVENTS.add("session attributeReplaced: " + e.getName() + " (old value " + e.getValue() + ")");
        }

        @Override
        public void attributeRemoved(HttpSessionBindingEvent e) {
            EVENTS.add("session attributeRemoved: " + e.getName());
        }
    }

    public static class CartServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            if (req.getServletPath().equals("/logout")) {
                req.getSession().invalidate();
                resp.getWriter().print("logged out");
                return;
            }
            HttpSession session = req.getSession();        // creates a session if none exists
            Integer items = (Integer) session.getAttribute("items");
            session.setAttribute("items", items == null ? 1 : items + 1);
            resp.getWriter().print("items in cart: " + session.getAttribute("items"));
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        ctx.addApplicationListener(AppStartupListener.class.getName());
        ctx.addApplicationListener(CacheWarmupListener.class.getName());
        ctx.addApplicationListener(SessionCounter.class.getName());
        ctx.addApplicationListener(RequestTracker.class.getName());
        ctx.addApplicationListener(AttributeAuditor.class.getName());
        Tomcat.addServlet(ctx, "cart", new CartServlet());
        ctx.addServletMapping("/cart", "cart");
        ctx.addServletMapping("/logout", "cart");
        tomcat.start();
        EVENTS.add("--- Tomcat started ---");

        String base = "http://localhost:" + tomcat.getConnector().getLocalPort();
        HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        for (String path : new String[] {"/cart", "/cart", "/logout"}) {
            HttpResponse<String> r = browser.send(HttpRequest.newBuilder(URI.create(base + path)).build(),
                    HttpResponse.BodyHandlers.ofString());
            System.out.println(path + " -> " + r.body());
        }

        EVENTS.add("--- Tomcat stopping ---");
        tomcat.stop();
        tomcat.destroy();
        System.out.println("Events in order:");
        EVENTS.forEach(e -> System.out.println("  " + e));
    }
}`,
    output: `/cart -> items in cart: 1
/cart -> items in cart: 2
/logout -> logged out
Events in order:
  contextInitialized (1st listener): creating connection pool
  context attributeAdded: pool
  contextInitialized (2nd listener): warming cache
  --- Tomcat started ---
  requestInitialized: /cart
  sessionCreated: active=1
  session attributeAdded: items=1
  requestDestroyed
  requestInitialized: /cart
  session attributeReplaced: items (old value 1)
  requestDestroyed
  requestInitialized: /logout
  sessionDestroyed: active=0
  session attributeRemoved: items
  requestDestroyed
  --- Tomcat stopping ---
  contextDestroyed (2nd listener): clearing cache
  contextDestroyed (1st listener): closing FakeConnectionPool(size=5)`,
    lineByLine: [
      { lines: '12', text: 'A synchronized list collects every event. main prints it after Tomcat has stopped, so the order is stable and nothing is printed from Tomcat\'s threads.' },
      { lines: '14-26', text: 'The first ServletContextListener creates an application-wide resource (a fake pool, a String here) and stores it as a ServletContext attribute. On shutdown it reads it back to close it.' },
      { lines: '28-38', text: 'A second ServletContextListener. It is declared after the first, so it is initialised second and destroyed first (reverse order).' },
      { lines: '40-52', text: 'HttpSessionListener counting active sessions with an AtomicInteger, because session events arrive on different request threads.' },
      { lines: '54-65', text: 'ServletRequestListener: runs at the beginning and end of every request.' },
      { lines: '67-88', text: 'One class can implement several listener interfaces. This one hears context attribute and session attribute events. For attributeReplaced, e.getValue() is the OLD value.' },
      { lines: '93-96', text: '/logout: invalidate() destroys the session. That fires sessionDestroyed first and then attributeRemoved for every attribute.' },
      { lines: '98-101', text: 'getSession() creates a session on the first call (firing sessionCreated) and reuses it afterwards. Setting "items" fires attributeAdded the first time and attributeReplaced after that.' },
      { lines: '111-115', text: 'addApplicationListener takes a class name; Tomcat creates the listener objects when the context starts, in this order. This plays the role of <listener> entries in web.xml.' },
      { lines: '119-120', text: 'tomcat.start(): both contextInitialized calls (and the attribute event caused by the first) happen inside start(), before any request can arrive.' },
      { lines: '123', text: 'A CookieManager makes HttpClient behave like a browser: it stores the JSESSIONID cookie and sends it back, so the second request reuses the same session (the count goes 1 → 2). The session ID itself is random, so it is never printed.' },
      { lines: '130-134', text: 'Stopping Tomcat fires contextDestroyed in reverse order. Then the full event list is printed. Tomcat logs to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Five listeners are registered on the context, followed by one servlet mapped to /cart and /logout.',
    'tomcat.start(): the context creates the listener instances and calls contextInitialized on the 1st listener (which sets the "pool" attribute, firing the context attributeAdded event) and then on the 2nd listener. Only then does the app accept requests.',
    'GET /cart (no cookie yet): requestInitialized → getSession() creates a session → sessionCreated (active=1) → setAttribute("items", 1) → attributeAdded → requestDestroyed. Tomcat sends a JSESSIONID cookie, which the CookieManager stores.',
    'GET /cart again with the cookie: same session. setAttribute("items", 2) replaces the value → attributeReplaced with old value 1.',
    'GET /logout: invalidate() → sessionDestroyed (active=0), then attributeRemoved for "items" → requestDestroyed.',
    'tomcat.stop(): servlets are destroyed, then contextDestroyed runs on the 2nd listener and then on the 1st, which can still read the pool attribute to close it.',
    'main prints the bodies (during the run) and then the recorded events. The output is the same on every run because every event finishes before the next request is sent.',
  ],
  diagram: {
    title: 'When each listener fires',
    ascii: `TOMCAT START
  contextInitialized   listener 1 ─▶ listener 2 ─▶ ...   (declaration order)
  filters init()  ─▶  load-on-startup servlets init()
  ─────────────────────── ready for requests ───────────────────────

Browser                         Tomcat / web app                    Events
  │ GET /cart (no cookie)          │
  │──────────────────────────────▶ │ requestInitialized
  │                                │ getSession() → new session ─▶ sessionCreated
  │                                │ setAttribute("items",1) ────▶ attributeAdded
  │ ◀── 200 + Set-Cookie JSESSIONID│ requestDestroyed
  │ GET /cart (Cookie: JSESSIONID) │
  │──────────────────────────────▶ │ requestInitialized
  │                                │ setAttribute("items",2) ────▶ attributeReplaced
  │ ◀── 200 ───────────────────────│ requestDestroyed
  │ GET /logout (Cookie)           │
  │──────────────────────────────▶ │ requestInitialized
  │                                │ invalidate() ───────────────▶ sessionDestroyed
  │                                │                              ▶ attributeRemoved
  │ ◀── 200 ───────────────────────│ requestDestroyed

  (a session that is never invalidated is destroyed by timeout, default 30 min)

TOMCAT STOP
  servlets destroy()  ─▶  filters destroy()
  contextDestroyed     ... ─▶ listener 2 ─▶ listener 1   (REVERSE order)`,
  },
  mistakes: [
    { mistake: 'Initialising a shared resource lazily inside a servlet\'s doGet with a "if (pool == null)" check.', fix: 'Two threads can both see null and create two pools. Create it once in ServletContextListener.contextInitialized and store it as a ServletContext attribute.' },
    { mistake: 'Starting threads or executors in contextInitialized and never stopping them.', fix: 'On redeploy the old threads keep running and leak the old class loader (Tomcat logs "appears to have started a thread ... but has failed to stop it"). Shut them down in contextDestroyed.' },
    { mistake: 'Expecting sessionCreated for every visitor.', fix: 'A session exists only after code calls request.getSession() (or getSession(true)). Pages that never touch the session never create one.' },
    { mistake: 'Relying on sessionDestroyed at server shutdown to save important data.', fix: 'Whether it fires depends on the session manager and persistence settings (verified above for Tomcat 11). Save important data as it changes, not at shutdown.' },
    { mistake: 'Using a plain int field in an HttpSessionListener to count sessions.', fix: 'Events arrive on many request threads. Use AtomicInteger or LongAdder.' },
    { mistake: 'Doing slow work (remote calls, big queries) in a ServletRequestListener.', fix: 'It runs on every single request, including static files. Keep it trivial, or use a filter mapped only to the URLs that need it.' },
  ],
  realTimeUsage: [
    'Classic Spring MVC (web.xml era): ContextLoaderListener is a ServletContextListener that builds the root WebApplicationContext (services, repositories, DataSource) from contextConfigLocation, stores it in the ServletContext, and closes it in contextDestroyed. Each DispatcherServlet then creates a child context for controllers.',
    'Spring Boot reverses the control: SpringApplication creates the ApplicationContext first and then starts the embedded Tomcat, so there is no ContextLoaderListener. Start-up hooks are ApplicationRunner/CommandLineRunner and @EventListener(ApplicationReadyEvent.class); shutdown hooks are @PreDestroy and ContextClosedEvent.',
    'Spring Boot registers any bean implementing a servlet listener interface (HttpSessionListener, ServletContextListener, ServletRequestListener, attribute listeners) with the embedded container; ServletListenerRegistrationBean does the same explicitly.',
    'Spring\'s RequestContextListener (a ServletRequestListener) and RequestContextFilter bind the current request to the thread so request- and session-scoped beans work. Spring Session uses session events (and its own SessionCreatedEvent/SessionDestroyedEvent) to keep Redis- or JDBC-backed sessions in sync.',
    'Spring Security\'s HttpSessionEventPublisher is an HttpSessionListener that turns servlet session events into Spring events; it is required for concurrent-session control ("maximum one login per user").',
    'Many legacy apps use a ServletContextListener to start Quartz schedulers, load reference data into a cache, or register JDBC drivers, and to deregister drivers in contextDestroyed to avoid class-loader leaks on redeploy.',
  ],
  interview: [
    {
      q: 'What is ServletContextListener used for, and when are its methods called?',
      a: 'It receives application lifecycle events. contextInitialized is called once when the web application starts, before any filter or servlet is initialised; contextDestroyed is called once when the application stops, after all servlets and filters have been destroyed. It is used to create and close application-wide resources such as connection pools, caches or schedulers, usually storing them as ServletContext attributes. With several listeners, initialisation follows declaration order and destruction runs in reverse.',
      followUps: ['How is this different from a servlet with load-on-startup?', 'What is Spring\'s ContextLoaderListener?', 'What is the Spring Boot equivalent?'],
    },
    {
      q: 'How would you count the number of active (logged-in) users?',
      a: 'Implement HttpSessionListener: increment an AtomicInteger in sessionCreated and decrement it in sessionDestroyed, and expose the value (for example through a ServletContext attribute or a metrics gauge). Remember that sessions are created only when code calls getSession(), and are destroyed on invalidate() or timeout, so the count is "active sessions", not exactly "users online right now". For logged-in users specifically, an HttpSessionAttributeListener watching a "user" attribute, or Spring Security\'s SessionRegistry, is more precise.',
      followUps: ['Why AtomicInteger?', 'What happens to the count in a cluster with several Tomcat nodes?', 'When does a session time out?'],
    },
    {
      q: 'What is the difference between HttpSessionListener and HttpSessionAttributeListener (and HttpSessionBindingListener)?',
      a: 'HttpSessionListener is told when whole sessions are created and destroyed. HttpSessionAttributeListener is told when any attribute in any session is added, replaced or removed. Both are registered once for the application. HttpSessionBindingListener is different: it is implemented by the attribute VALUE class itself and is not registered at all; the object gets valueBound/valueUnbound when it is put into or removed from a session.',
      followUps: ['In which order do sessionDestroyed and attributeRemoved fire on invalidate()?', 'What does getValue() return in attributeReplaced?'],
    },
    {
      q: 'Is sessionDestroyed guaranteed to be called when the server shuts down?',
      a: 'No. It depends on the session manager. In Tomcat with session persistence enabled, sessions are serialised to disk at shutdown and restored at start-up, and sessionDestroyed is not fired for them. Without persistence, Tomcat 11 expires the sessions at stop and does fire it. A crash (kill -9) fires nothing. So sessionDestroyed is good for bookkeeping, but critical data should be saved as it changes.',
      followUps: ['How do externalised sessions (Spring Session with Redis) change this?', 'What is session passivation?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which listener is notified when the web application starts and stops?',
      options: ['HttpSessionListener', 'ServletRequestListener', 'ServletContextListener', 'HttpSessionAttributeListener'], answer: 2,
      explanation: 'ServletContextListener has contextInitialized and contextDestroyed.',
      whyWrong: ['That is for sessions.', 'That is for each request.', '', 'That is for session attributes.'],
    },
    {
      difficulty: 'BASIC', question: 'Which annotation registers a listener class in a WAR without web.xml?',
      options: ['@WebListener', '@WebServlet', '@Listener', '@EventListener'], answer: 0,
      explanation: '@WebListener (jakarta.servlet.annotation) marks a servlet listener for the container to register.',
      whyWrong: ['', '@WebServlet registers servlets.', 'There is no @Listener in the Servlet API.', '@EventListener is a Spring annotation for Spring application events.'],
    },
    {
      difficulty: 'BASIC', question: 'When is HttpSessionListener.sessionCreated called?',
      options: ['On every request', 'When the application starts', 'When a cookie is sent', 'When a new session is actually created, e.g. by the first request.getSession()'], answer: 3,
      explanation: 'A session is created on demand. Requests that never call getSession() do not create one.',
      whyWrong: ['Requests trigger ServletRequestListener.', 'App start triggers ServletContextListener.', 'Cookies alone do not create sessions.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Listeners L1 and L2 (both ServletContextListener) are declared in that order. What does the log contain after start and stop?',
      code: `// L1: contextInitialized → log("L1 init"), contextDestroyed → log("L1 destroy")
// L2: contextInitialized → log("L2 init"), contextDestroyed → log("L2 destroy")`,
      options: ['L1 init, L2 init, L1 destroy, L2 destroy', 'L1 init, L2 init, L2 destroy, L1 destroy', 'L2 init, L1 init, L1 destroy, L2 destroy', 'The order is random'], answer: 1,
      explanation: 'Initialisation follows declaration order and destruction runs in reverse. The lesson example shows exactly this with its two context listeners on Tomcat 11.',
      whyWrong: ['Destruction is reversed.', '', 'Initialisation follows declaration order.', 'The spec defines the order.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A servlet calls request.getSession(false) for a visitor who has no session. What happens?',
      options: ['A new session is created and sessionCreated fires', 'It returns null and no listener fires', 'It throws IllegalStateException', 'It returns an empty session that is not stored'], answer: 1,
      explanation: 'getSession(false) never creates a session; it returns null when none exists.',
      whyWrong: ['That is getSession() / getSession(true).', '', 'No exception; null is the documented result.', 'There is no such "empty session".'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A session holds attribute "items". The code calls session.invalidate(). In Tomcat 11, which listener event comes first?',
      options: ['HttpSessionListener.sessionDestroyed', 'HttpSessionAttributeListener.attributeRemoved', 'ServletContextListener.contextDestroyed', 'Both fire at exactly the same time on different threads'], answer: 0,
      explanation: 'sessionDestroyed means "about to be invalidated", so it fires while attributes are still readable; the attributes are then removed (attributeRemoved). The lesson output shows this order.',
      whyWrong: ['', 'Attributes are removed after sessionDestroyed.', 'The app is not stopping.', 'They fire one after another on the same thread.'],
    },
    {
      difficulty: 'ADVANCED', question: 'session.setAttribute("items", 1) and later session.setAttribute("items", 2). In attributeReplaced(HttpSessionBindingEvent e), what is e.getValue()?',
      options: ['2', 'null', '1', 'The whole session'], answer: 2,
      explanation: 'For a replace, the event carries the OLD value. Read the new one with e.getSession().getAttribute(e.getName()). The example prints "old value 1".',
      whyWrong: ['That is the new value, read from the session.', 'The old value is passed, not null.', '', 'getValue returns the attribute value only.'],
    },
    {
      difficulty: 'ADVANCED', question: 'With servlet "A" (load-on-startup 1) and a ServletContextListener in the same app, which runs first at start-up?',
      options: ['The listener\'s contextInitialized', 'Servlet A\'s init()', 'They run in parallel', 'Whichever is declared first in web.xml'], answer: 0,
      explanation: 'The spec requires all ServletContextListeners to be notified before any filter or servlet is initialised.',
      whyWrong: ['', 'Servlets are initialised after context listeners.', 'Start-up is sequential.', 'Declaration order only matters among listeners of the same kind.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In a classic (non-Boot) Spring MVC WAR, what does ContextLoaderListener do?',
      options: ['It maps URLs to controllers', 'It is a ServletContextListener that creates the root WebApplicationContext at start-up and closes it at shutdown', 'It listens to HTTP requests and logs them', 'It loads JSP pages'], answer: 1,
      explanation: 'It reads contextConfigLocation, builds the root context (services, repositories), stores it in the ServletContext, and closes it in contextDestroyed. DispatcherServlet creates a child context for the web layer.',
      whyWrong: ['That is DispatcherServlet\'s HandlerMapping.', '', 'It does not handle requests.', 'JSPs are compiled by the container (Jasper).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring Boot, you want to warm a cache once the application is fully started and ready to serve traffic. What is the most idiomatic choice?',
      options: ['A ServletRequestListener', 'A static block in the controller', 'An @EventListener method for ApplicationReadyEvent (or an ApplicationRunner)', 'An HttpSessionListener'], answer: 2,
      explanation: 'Boot creates the context before starting the embedded server, so Spring\'s own events and runners are the natural hooks. ApplicationReadyEvent is published after the app has started.',
      whyWrong: ['That runs on every request.', 'Static blocks run at class loading and cannot use injected beans.', '', 'That runs per session.'],
    },
  ],
  keyDefinitions: [
    { term: 'ServletContextListener', meaning: 'contextInitialized/contextDestroyed: app start (before servlets) and stop (after servlets).' },
    { term: 'HttpSessionListener', meaning: 'sessionCreated/sessionDestroyed: session created by getSession(), destroyed by invalidate() or timeout.' },
    { term: 'ServletRequestListener', meaning: 'requestInitialized/requestDestroyed around every request.' },
    { term: 'Attribute listeners', meaning: 'ServletContextAttributeListener, HttpSessionAttributeListener, ServletRequestAttributeListener: added/replaced/removed.' },
    { term: '@WebListener', meaning: 'Annotation that registers a listener class (alternatives: <listener> in web.xml, ServletContext.addListener).' },
    { term: 'ContextLoaderListener', meaning: 'Spring\'s ServletContextListener that boots the root WebApplicationContext in classic Spring MVC.' },
    { term: 'ApplicationReadyEvent', meaning: 'Spring Boot event published when the app has started; the modern start-up hook.' },
  ],
  importantNotes: [
    'Context listeners: init in declaration order before filters/servlets; destroy in reverse after them.',
    'Sessions exist only after getSession(); getSession(false) never creates one.',
    'On invalidate(): sessionDestroyed first, then attributeRemoved.',
    'attributeReplaced gives the OLD value in getValue().',
    'sessionDestroyed at shutdown depends on session persistence; verified: fires in default embedded Tomcat 11, not when sessions are persisted.',
    'Listeners are shared across threads: use thread-safe counters.',
  ],
  quickRevision: [
    'App start/stop → ServletContextListener. Sessions → HttpSessionListener. Requests → ServletRequestListener.',
    'Attribute changes → *AttributeListener; value objects → HttpSessionBindingListener.',
    'Register: @WebListener, web.xml <listener>, addListener, or a Spring Boot bean.',
    'Classic Spring: ContextLoaderListener. Spring Boot: ApplicationReadyEvent, ApplicationRunner, @PreDestroy.',
  ],
}
