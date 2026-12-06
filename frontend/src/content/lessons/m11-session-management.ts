import type { Lesson } from '../types'

export const sessionManagement: Lesson = {
  slug: 'm11-session-management',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x)',
  readMinutes: 22,
  kidExplanation:
    'Imagine a cloakroom at a wedding hall. You hand over your bag and the attendant gives you a small token with a number on it. The attendant does not remember your face; every time you come back you just show the token and get your own bag. A web server is like that forgetful attendant: it does not remember you between clicks. The session is your bag kept on the server, and the JSESSIONID cookie is the numbered token your browser shows on every visit.',
  simplerExplanation:
    'The server keeps a small box of your data (your cart, your login) and gives your browser a ticket number. Each time the browser asks for a page, it shows the ticket, and the server opens the right box. Another example: a hospital gives you a patient ID card on your first visit. Doctors do not remember you, but when you show the card, they pull out your file with all your earlier notes. Lose the card (clear cookies) and you are treated as a new patient.',
  definition:
    'Session management is the set of techniques a web application uses to recognise the same user across several HTTP requests, because HTTP itself is stateless. The classic techniques are cookies, URL rewriting, hidden form fields and the Servlet API\'s HttpSession. An HttpSession is a server-side object (a map of attributes plus metadata) created by the container and identified by a random session ID, which the browser sends back on every request, normally in a cookie named JSESSIONID.',
  why: [
    'HTTP is stateless: each request is independent, and the server does not know that request 2 came from the same person as request 1.',
    'Real applications need memory between clicks: who is logged in, what is in the shopping cart, which step of a multi-page form the user is on, the chosen language.',
    'Keeping the data on the server (in the session) is safer than sending it to the browser, where users can read and change it.',
    'Session handling is the basis of login security: session fixation, session hijacking, timeouts and logout all depend on handling the session ID correctly.',
    'Interviewers ask about getSession() vs getSession(false), how JSESSIONID works, and how sessions behave behind a load balancer.',
  ],
  realWorld: {
    title: 'Adding items to an online shopping cart',
    text: 'You open a shopping site and add a pen to your cart. The server creates a session, stores cart=[Pen] in it, and replies with Set-Cookie: JSESSIONID=...; Path=/; HttpOnly. You add a notebook: your browser sends Cookie: JSESSIONID=..., the server finds the same session and the cart becomes [Pen, Notebook]. When you log in, the server changes the session ID (so an attacker who knew the old one gains nothing) but keeps your cart. When you click Logout, the server invalidates the session and the cart is gone.',
  },
  internal: [
    'Technique 1, cookies: the server sends Set-Cookie: name=value and the browser sends Cookie: name=value back on later requests to the same site. Simple and automatic, but the user can disable or delete cookies, and anything stored there is visible to the client.',
    'Technique 2, URL rewriting: the ID is added to every link, e.g. /cart;jsessionid=ABC123. In servlets you write response.encodeURL("/cart") (or encodeRedirectURL for redirects); the container appends ;jsessionid=... only when it cannot rely on cookies. It works without cookies but leaks the ID into logs, browser history and Referer headers, so most apps disable it (Spring Boot: server.servlet.session.tracking-modes=cookie).',
    'Technique 3, hidden form fields: <input type="hidden" name="step" value="2"> carries data from one form page to the next. It works only for form submissions (POST/GET of forms) and the user can edit the value, so it must never carry trusted data such as prices or roles.',
    'Technique 4, HttpSession: the container stores a session object on the server and needs only the ID from the client (via cookie or URL rewriting). request.getSession() returns the current session or creates a new one; request.getSession(false) returns the current session or null and never creates one.',
    'HttpSession API: setAttribute(name, value), getAttribute(name) (returns Object, so cast), removeAttribute(name), getId(), isNew() (true until the client has sent the ID back), getCreationTime(), getLastAccessedTime(), setMaxInactiveInterval(seconds), invalidate() (destroys the session; later calls on it throw IllegalStateException).',
    'Timeout: a session expires after it has been idle longer than its max inactive interval. The default comes from <session-config><session-timeout>30</session-timeout></session-config> in web.xml (minutes; Tomcat\'s default is 30) or server.servlet.session.timeout=30m in Spring Boot. setMaxInactiveInterval(seconds) overrides it for one session; zero or a negative value means it never times out.',
    'How JSESSIONID works in Tomcat: when getSession() creates a session, Tomcat\'s session manager generates a random ID with a secure random generator, stores the session in an in-memory map keyed by ID, and adds Set-Cookie: JSESSIONID=<id>; Path=<context path>; HttpOnly to the response. On each later request it reads the cookie, looks up the session and updates its last-accessed time. A background thread removes expired sessions.',
    'Session fixation: an attacker tricks a victim into using a session ID the attacker already knows (for example via a link with ;jsessionid=), waits for the victim to log in, then uses the same ID. Defence: give the user a new ID at login with request.changeSessionId() (Servlet 3.1+), which keeps the attributes but changes the ID. Tomcat\'s authenticator and Spring Security do this automatically.',
    'Clusters: in-memory sessions live in one server\'s heap. Behind a load balancer you either use sticky sessions (the balancer always sends a user to the same node; simple, but sessions are lost if that node dies), container session replication (Tomcat DeltaManager/BackupManager), or an external store such as Spring Session with Redis or JDBC, which replaces HttpSession with a shared, centrally stored implementation. Session attributes should be Serializable for replication or external storage.',
    'Stateless alternative: REST APIs usually avoid server sessions entirely. After login the server issues a signed token (often a JWT) that the client sends in the Authorization: Bearer header; any node can verify it without shared session storage. The trade-off is that a token cannot easily be revoked before it expires.',
  ],
  syntax: {
    code: `// ---- HttpSession API ----
HttpSession session = request.getSession();        // existing or NEW
HttpSession maybe   = request.getSession(false);   // existing or null
session.setAttribute("user", userDto);
UserDto u = (UserDto) session.getAttribute("user"); // returns Object: cast
session.removeAttribute("cart");
session.setMaxInactiveInterval(15 * 60);            // seconds, this session only
String newId = request.changeSessionId();           // after login (anti-fixation)
session.invalidate();                               // logout

// ---- URL rewriting: works even when cookies are disabled ----
String link = response.encodeURL("/cart");          // "/cart;jsessionid=..." if needed
response.sendRedirect(response.encodeRedirectURL("/home"));

// ---- Hidden form field (multi-step form) ----
// <form method="post" action="/checkout">
//   <input type="hidden" name="step" value="2">
// </form>

// ---- WAR deployment: annotation + web.xml (Tomcat) ----
@WebServlet("/cart")
public class CartServlet extends HttpServlet { ... }

<!-- WEB-INF/web.xml -->
<session-config>
    <session-timeout>30</session-timeout>           <!-- minutes -->
    <cookie-config>
        <http-only>true</http-only>
        <secure>true</secure>
    </cookie-config>
    <tracking-mode>COOKIE</tracking-mode>            <!-- disable URL rewriting -->
</session-config>

# ---- Spring Boot application.properties ----
server.servlet.session.timeout=30m
server.servlet.session.cookie.http-only=true
server.servlet.session.cookie.secure=true
server.servlet.session.tracking-modes=cookie`,
    note: 'The runnable example registers servlets programmatically on embedded Tomcat only so it fits in one file; in a WAR you would use @WebServlet or web.xml as shown.',
  },
  example: {
    title: 'A cart and visit counter in HttpSession, tested with a cookie-aware and a cookie-less client',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.CookieManager;
import java.net.URI;
import java.net.http.*;
import java.util.ArrayList;
import java.util.List;

public class Main {
    public static class CartServlet extends HttpServlet {
        @Override
        @SuppressWarnings("unchecked")
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            HttpSession session = req.getSession();          // find or create
            if (session.isNew()) {
                session.setMaxInactiveInterval(15 * 60);     // 15 minutes idle timeout
                session.setAttribute("cart", new ArrayList<String>());
            }
            Integer visits = (Integer) session.getAttribute("visits");
            visits = (visits == null) ? 1 : visits + 1;
            session.setAttribute("visits", visits);
            List<String> cart = (List<String>) session.getAttribute("cart");
            String item = req.getParameter("add");
            if (item != null) cart.add(item);
            resp.setContentType("text/plain");
            resp.getWriter().println("visits=" + visits + " cart=" + cart + " new=" + session.isNew());
        }
    }

    public static class LoginServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            HttpSession session = req.getSession();
            String oldId = session.getId();
            String newId = req.changeSessionId();            // defeat session fixation
            session.setAttribute("user", "asha");
            resp.getWriter().println("logged in, id changed=" + !oldId.equals(newId)
                + ", cart kept=" + session.getAttribute("cart"));
        }
    }

    public static class LogoutServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            HttpSession session = req.getSession(false);     // do NOT create one
            if (session != null) session.invalidate();
            resp.getWriter().println(session != null ? "session invalidated" : "no session");
        }
    }

    static int port;

    static void get(HttpClient c, String label, String path) throws Exception {
        HttpResponse<String> r = c.send(
            HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(),
            HttpResponse.BodyHandlers.ofString());
        boolean gotCookie = r.headers().allValues("Set-Cookie").stream()
            .anyMatch(h -> h.startsWith("JSESSIONID="));
        System.out.println(label + " " + path + " -> " + r.body().trim()
            + (gotCookie ? "  [new JSESSIONID cookie]" : ""));
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        Tomcat.addServlet(ctx, "cart", new CartServlet());
        Tomcat.addServlet(ctx, "login", new LoginServlet());
        Tomcat.addServlet(ctx, "logout", new LogoutServlet());
        ctx.addServletMapping("/cart", "cart");
        ctx.addServletMapping("/login", "login");
        ctx.addServletMapping("/logout", "logout");
        tomcat.start();
        port = tomcat.getConnector().getLocalPort();

        HttpClient asha = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        HttpClient guest = HttpClient.newHttpClient();     // no cookie support

        get(asha, "asha ", "/cart?add=Pen");
        get(asha, "asha ", "/cart?add=Book");
        get(asha, "asha ", "/login");
        get(asha, "asha ", "/cart");
        get(guest, "guest", "/cart");
        get(guest, "guest", "/cart");
        get(asha, "asha ", "/logout");
        get(asha, "asha ", "/cart");
        get(guest, "guest", "/logout");

        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `asha  /cart?add=Pen -> visits=1 cart=[Pen] new=true  [new JSESSIONID cookie]
asha  /cart?add=Book -> visits=2 cart=[Pen, Book] new=false
asha  /login -> logged in, id changed=true, cart kept=[Pen, Book]  [new JSESSIONID cookie]
asha  /cart -> visits=3 cart=[Pen, Book] new=false
guest /cart -> visits=1 cart=[] new=true  [new JSESSIONID cookie]
guest /cart -> visits=1 cart=[] new=true  [new JSESSIONID cookie]
asha  /logout -> session invalidated
asha  /cart -> visits=1 cart=[] new=true  [new JSESSIONID cookie]
guest /logout -> no session`,
    lineByLine: [
      { lines: '1-9', text: 'Servlet API, embedded Tomcat and JDK HttpClient imports. java.net.CookieManager gives the client browser-like cookie storage. Compile and run with tomcat-embed-core on the classpath; Tomcat logs go to stderr and the output shown is stdout only.' },
      { lines: '16', text: 'getSession() returns the session whose ID the client sent, or creates a new one (and makes Tomcat add a JSESSIONID Set-Cookie header to the response).' },
      { lines: '17-20', text: 'isNew() is true for a session the client has not yet sent back. We set a 15-minute idle timeout for this session and an empty cart.' },
      { lines: '21-23', text: 'getAttribute returns Object, so we cast. The first time it is null. We store the new count back with setAttribute (needed for immutable values like Integer, and important for replicated or external session stores to notice the change).' },
      { lines: '24-26', text: 'The cart list lives in the session; adding to it changes the stored object. ?add=Pen adds an item.' },
      { lines: '28', text: 'The body shows the visit count, the cart and whether the session is new. The session ID itself is never printed: it is a secret and changes every run.' },
      { lines: '35-37', text: 'Login: changeSessionId() gives the existing session a fresh random ID and returns it. Attributes are kept. We only print whether the ID changed (true), never the IDs themselves.' },
      { lines: '47-49', text: 'Logout uses getSession(false) so it never creates a session just to destroy it. invalidate() unbinds all attributes and removes the session.' },
      { lines: '55-62', text: 'Helper that sends a GET and prints the body. It also reports whether the response carried a new JSESSIONID cookie, without showing its value.' },
      { lines: '66-78', text: 'Starts Tomcat on a free port with the three servlets mapped programmatically (in a WAR you would use @WebServlet or web.xml).' },
      { lines: '80-81', text: 'Two clients: asha stores and resends cookies like a browser; guest has no cookie handler, like a browser with cookies disabled.' },
      { lines: '83-91', text: 'The scenario: two cart visits, login, another visit, two guest visits, logout, a visit after logout, and a guest logout.' },
      { lines: '93-94', text: 'Stops Tomcat and releases its resources so the program exits.' },
    ],
  },
  execution: [
    'Tomcat starts with /cart, /login and /logout. Two HttpClients are created: asha with a CookieManager, guest without one.',
    'asha /cart?add=Pen: no cookie is sent, so getSession() creates a session. visits=1, cart=[Pen], new=true, and the response carries Set-Cookie: JSESSIONID=...; Path=/; HttpOnly, which the CookieManager stores.',
    'asha /cart?add=Book: the client sends Cookie: JSESSIONID=..., Tomcat finds the same session, so visits=2, cart=[Pen, Book], new=false, and no new cookie is needed.',
    'asha /login: changeSessionId() replaces the ID. Tomcat sends a new JSESSIONID cookie, the client replaces the old one, and the cart [Pen, Book] is still there.',
    'asha /cart: the new ID finds the same session object: visits=3. Session data survived the ID change.',
    'guest /cart twice: guest never sends a cookie, so every request creates a brand-new session: visits=1 and new=true each time, with a new cookie that is ignored. (This is why URL rewriting exists.)',
    'asha /logout: getSession(false) finds the session and invalidate() destroys it.',
    'asha /cart: the browser still sends its old cookie, but Tomcat no longer knows that ID, so getSession() creates a fresh session: visits=1, cart=[].',
    'guest /logout: no session exists and getSession(false) returns null, so nothing is created. Tomcat stops.',
  ],
  diagram: {
    title: 'How the JSESSIONID cookie links requests to one HttpSession',
    ascii: `  Browser                                  Tomcat (session manager)
     │  GET /cart?add=Pen   (no cookie)          │
     │──────────────────────────────────────────▶│ getSession() → create session S1
     │                                            │ sessions["A1F..."] = S1 {cart=[Pen]}
     │  200  Set-Cookie: JSESSIONID=A1F...;       │
     │       Path=/; HttpOnly                     │
     │◀──────────────────────────────────────────│
     │  GET /cart?add=Book                        │
     │  Cookie: JSESSIONID=A1F...                 │
     │──────────────────────────────────────────▶│ lookup "A1F..." → S1 {cart=[Pen,Book]}
     │◀────────────────────────── 200 ────────────│
     │  POST /login                               │ changeSessionId(): "A1F..." → "9C2..."
     │◀──── 200  Set-Cookie: JSESSIONID=9C2... ───│ (same S1 object, new key)
     │  GET /logout   Cookie: JSESSIONID=9C2...   │
     │──────────────────────────────────────────▶│ S1.invalidate() → removed
     │                                            │
  idle > max inactive interval  ──────────────────▶ background thread expires S1`,
  },
  mistakes: [
    { mistake: 'Calling request.getSession() in a filter or status check, creating sessions for every bot and anonymous visitor.', fix: 'Use getSession(false) when you only want to read an existing session, and check for null.' },
    { mistake: 'Not changing the session ID at login.', fix: 'Call request.changeSessionId() right after successful authentication (Spring Security does this by default with its session fixation protection).' },
    { mistake: 'Calling session.getAttribute(...) after session.invalidate() in the same request.', fix: 'An invalidated session throws IllegalStateException. Read what you need first, then invalidate, and call getSession() if you need a new one.' },
    { mistake: 'Storing large objects (whole result lists, images) in the session.', fix: 'Sessions live in server memory for every user until they time out. Store small identifiers and reload data, or use a cache.' },
    { mistake: 'Storing non-Serializable objects in the session of a clustered or Spring Session application.', fix: 'Session attributes must be Serializable to be replicated or saved in Redis/JDBC.' },
    { mistake: 'Logging or printing session IDs, or allowing ;jsessionid= in URLs.', fix: 'A session ID is as good as a password while the session lives. Do not log it, use cookies only (tracking-mode COOKIE) and HTTPS.' },
  ],
  realTimeUsage: [
    'Spring Security keeps the authenticated user (the SecurityContext) in the HttpSession for form-login applications and changes the session ID on login (sessionFixation().changeSessionId() is the default on Servlet 3.1+ containers).',
    'Spring Boot exposes server.servlet.session.timeout, server.servlet.session.cookie.* and server.servlet.session.tracking-modes to configure the embedded Tomcat session manager; Spring MVC\'s @SessionAttributes and session-scoped beans (@SessionScope) are backed by HttpSession.',
    'Spring Session (spring-session-data-redis or spring-session-jdbc) replaces the container\'s HttpSession with one stored in Redis or a database, so any node in a Kubernetes deployment can serve any request without sticky sessions.',
    'Load balancers such as AWS ALB, NGINX and HAProxy offer sticky sessions (session affinity), often keyed on the JSESSIONID cookie, for applications that keep sessions in memory.',
    'Stateless REST APIs secured with Spring Security\'s OAuth2 resource server use SessionCreationPolicy.STATELESS and JWT bearer tokens instead of HttpSession.',
  ],
  interview: [
    {
      q: 'Why do we need session management, and what techniques exist?',
      a: 'HTTP is stateless, so the server cannot tell that two requests come from the same user. Session management fixes this. The four classic techniques are cookies (data or an ID stored in the browser and sent back automatically), URL rewriting (the ID appended to every URL, e.g. ;jsessionid=), hidden form fields (data carried from one form to the next) and HttpSession (data kept on the server, identified by an ID carried by a cookie or URL rewriting). HttpSession with a cookie is the standard choice for server-rendered apps; stateless tokens are common for REST APIs.',
      followUps: ['What happens if the user disables cookies?', 'Which technique is the least secure and why?'],
    },
    {
      q: 'What is the difference between request.getSession() and request.getSession(false)?',
      a: 'getSession() (same as getSession(true)) returns the current session or creates a new one if none exists. getSession(false) returns the current session or null, and never creates one. Use getSession(false) to check whether a user is logged in, in logout code, and in filters, so you do not create unnecessary sessions.',
      followUps: ['When is session.isNew() true?', 'What does getSession() do after the session was invalidated?'],
    },
    {
      q: 'What is session fixation and how do you prevent it?',
      a: 'In a session fixation attack, the attacker makes the victim use a session ID the attacker knows (for example by sending a link containing ;jsessionid=XYZ). If the application keeps the same ID after the victim logs in, the attacker can use XYZ to act as the victim. Prevention: issue a new session ID at login with request.changeSessionId() (or invalidate the old session and create a new one), disable URL-based session tracking, and use HttpOnly and Secure cookies over HTTPS. Spring Security and Tomcat\'s built-in authenticators change the ID on login automatically.',
      followUps: ['How is changeSessionId() different from invalidate() + getSession()?', 'What is session hijacking?'],
    },
    {
      q: 'How do you handle sessions when the application runs on several servers behind a load balancer?',
      a: 'Options: (1) sticky sessions, where the balancer routes a user to the same node; easy but sessions die with the node and load can be uneven. (2) Session replication between container nodes (Tomcat clustering), which copies session changes to other nodes. (3) An external session store such as Spring Session with Redis or JDBC, so all nodes share sessions. (4) Going stateless with JWTs or other tokens so no server-side session is needed. In cloud and Kubernetes deployments, Spring Session with Redis or stateless tokens are the common choices.',
      followUps: ['Why must session attributes be Serializable?', 'What are the downsides of JWT compared with server sessions?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Why is session management needed in web applications?',
      options: ['HTTP is stateless, so each request is independent', 'HTTP encrypts every request', 'Browsers cannot store any data', 'Servlets are created per request'], answer: 0,
      explanation: 'Without a session mechanism the server cannot connect one request to the next.',
      whyWrong: ['', 'Encryption comes from HTTPS and has nothing to do with state.', 'Browsers store cookies and more.', 'One servlet instance usually serves all requests.'],
    },
    {
      difficulty: 'BASIC', question: 'What is the default name of the session ID cookie in Tomcat and other Servlet containers?',
      options: ['SESSIONID', 'JSESSIONID', 'PHPSESSID', 'SID'], answer: 1,
      explanation: 'The Servlet specification uses JSESSIONID as the default session tracking cookie name.',
      whyWrong: ['Not the servlet default.', '', 'PHPSESSID is PHP\'s default.', 'Not the servlet default.'],
    },
    {
      difficulty: 'BASIC', question: 'Which call ends a session immediately, for example on logout?',
      options: ['session.removeAttribute("user")', 'session.setMaxInactiveInterval(60)', 'session.invalidate()', 'request.getSession(false)'], answer: 2,
      explanation: 'invalidate() destroys the session and unbinds all its attributes.',
      whyWrong: ['That removes one attribute; the session stays alive.', 'That only sets the idle timeout to one minute.', '', 'That just looks up the session.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A request arrives with no session cookie. What does this servlet code print?',
      code: `HttpSession s = request.getSession(false);
response.getWriter().println(s == null ? "none" : "found");`,
      options: ['found', 'A NullPointerException', 'A new session is created and "found" is printed', 'none'], answer: 3,
      explanation: 'getSession(false) never creates a session; with no ID it returns null. (Verified on Tomcat 11.)',
      whyWrong: ['There is no session to find.', 'The code checks for null before using s.', 'getSession(false) does not create sessions; getSession() would.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens here?',
      code: `HttpSession s = request.getSession();
s.invalidate();
Object user = s.getAttribute("user");`,
      options: ['user is null', 'IllegalStateException is thrown', 'The session is recreated automatically', 'It does not compile'], answer: 1,
      explanation: 'Calling most methods on an invalidated session throws IllegalStateException. (Verified on Tomcat 11.)',
      whyWrong: ['It does not quietly return null.', '', 'Only request.getSession() can create a new session.', 'The code compiles fine.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'In web.xml, <session-timeout>20</session-timeout> sets the timeout to:',
      options: ['20 seconds', '20 hours', '20 minutes of inactivity', '20 requests'], answer: 2,
      explanation: 'session-timeout is in minutes and counts idle time. setMaxInactiveInterval() uses seconds.',
      whyWrong: ['That is the unit of setMaxInactiveInterval(), not web.xml.', 'The unit is minutes.', '', 'Timeouts are time-based.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A browser has cookies disabled. A new session is created and the page renders a link with response.encodeURL("/cart"). What does the link look like in Tomcat?',
      options: ['/cart;jsessionid=<session id>', '/cart?session=true', '/cart (unchanged)', '/jsessionid/cart'], answer: 0,
      explanation: 'URL rewriting appends ;jsessionid=<id> as a path parameter when the container cannot rely on a cookie. (Verified on Tomcat 11 with a new session and no cookie in the request.)',
      whyWrong: ['', 'That is not the servlet format.', 'It is unchanged only when the client is known to send the cookie.', 'The ID is appended as a path parameter, not a path segment.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which method protects against session fixation while keeping the user\'s cart?',
      options: ['session.invalidate()', 'request.changeSessionId()', 'session.setMaxInactiveInterval(0)', 'response.encodeURL(...)'], answer: 1,
      explanation: 'changeSessionId() (Servlet 3.1+) gives the same session a new ID, so attributes such as the cart remain.',
      whyWrong: ['invalidate() removes the attributes too.', '', 'Zero or negative means the session never times out, which is worse.', 'encodeURL adds the ID to URLs; it does not change it.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An app stores sessions in memory and runs on 3 Tomcat nodes behind a round-robin load balancer. Users get logged out randomly. Best fix?',
      options: ['Increase session-timeout to 24 hours', 'Use URL rewriting', 'Store the user name in a hidden form field', 'Enable sticky sessions or move sessions to a shared store such as Spring Session with Redis'], answer: 3,
      explanation: 'Requests land on nodes that do not have the session. Affinity or a shared store fixes that.',
      whyWrong: ['The session is missing on the other node, not expired.', 'The ID still points to a session that lives only on one node.', 'Hidden fields are editable by the user and not a login mechanism.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do most modern REST APIs avoid HttpSession?',
      options: ['HttpSession is removed in Servlet 6', 'Stateless tokens (e.g. JWT in the Authorization header) let any node handle any request without shared session storage', 'Sessions cannot store objects', 'Browsers block JSESSIONID for APIs'], answer: 1,
      explanation: 'Stateless authentication scales horizontally and suits mobile and SPA clients. The trade-off is harder token revocation.',
      whyWrong: ['HttpSession is still fully supported.', '', 'Sessions store any objects.', 'Browsers do not block it.'],
    },
  ],
  keyDefinitions: [
    { term: 'Stateless protocol', meaning: 'Each request is handled independently with no memory of previous ones (HTTP).' },
    { term: 'HttpSession', meaning: 'Server-side per-user attribute store, identified by a session ID.' },
    { term: 'JSESSIONID', meaning: 'Default name of the cookie (or URL path parameter) carrying the servlet session ID.' },
    { term: 'URL rewriting', meaning: 'Adding ;jsessionid=<id> to URLs via encodeURL so sessions work without cookies.' },
    { term: 'Session fixation', meaning: 'Attack where the victim logs in with a session ID the attacker already knows; fixed by changing the ID at login.' },
    { term: 'Sticky session', meaning: 'Load balancer routing all requests of one user to the same server node.' },
  ],
  importantNotes: [
    'getSession() creates if missing; getSession(false) never creates and may return null.',
    'web.xml session-timeout is in minutes; setMaxInactiveInterval is in seconds.',
    'Call changeSessionId() after login; invalidate() on logout.',
    'Never log or print session IDs, and prefer cookie-only tracking over HTTPS.',
    'Session attributes should be small and Serializable, especially in clusters.',
  ],
  quickRevision: [
    'Techniques: cookies, URL rewriting, hidden form fields, HttpSession.',
    'Flow: first request → session created → Set-Cookie: JSESSIONID → browser sends Cookie on every request.',
    'API: setAttribute, getAttribute (cast), removeAttribute, invalidate, isNew, setMaxInactiveInterval, changeSessionId.',
    'Tomcat default timeout: 30 minutes. Spring Boot: server.servlet.session.timeout.',
    'Clusters: sticky sessions, replication, Spring Session (Redis/JDBC), or stateless JWT.',
  ],
}
