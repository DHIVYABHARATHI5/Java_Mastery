import type { Lesson } from '../types'

export const clientServerArchitecture: Lesson = {
  slug: 'm11-client-server-architecture',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x), Tomcat 10.1/11',
  readMinutes: 21,
  kidExplanation:
    'Think of a school library. Many students (clients) walk up to the counter and ask for a book. The librarian (server) never runs around the school pushing books at children; she waits at the counter, and every time a student asks, she finds the book and hands it over. Many students can be helped because the library has several helpers at the counter. That is client-server: the client always asks first, the server answers, and one server helps lots of clients.',
  simplerExplanation:
    'A TV remote and a TV: you press a button (the request), the TV changes channel (the response). The TV never presses your buttons. Another example: an ATM. You are the client; the bank\'s computer far away is the server. Thousands of people use ATMs at the same moment, and the bank\'s server answers each of them with their own balance, never mixing up who asked what.',
  definition:
    'Client-server architecture splits an application into two roles. A client (browser, mobile app, another service) sends requests; a server listens on a network address and port, processes each request and returns a response. Communication is client-initiated: the server only replies. In Java web applications the server side is a servlet container such as Tomcat, which serves many clients at the same time by handling each request on a worker thread from a pool (200 threads by default in Tomcat). Systems are usually arranged in tiers: presentation (browser), application (Tomcat / Spring Boot) and data (database).',
  why: [
    'Central data and rules: every client sees the same up-to-date data because it lives on the server, not on each device.',
    'Security: business logic and database credentials stay on the server; the client only gets what it is allowed to see.',
    'Scalability: you can add more servers behind a load balancer when traffic grows, without changing the clients.',
    'Many kinds of clients can share one back end: a React web app, an Android app and a partner system can all call the same Spring Boot API.',
    'Interviews ask about 3-tier architecture, statelessness, load balancing and thread-per-request constantly, because they explain how real Java systems behave under load.',
  ],
  realWorld: {
    title: 'IRCTC-style train booking at 10 AM',
    text: 'At Tatkal booking time, lakhs of clients (browsers and mobile apps) send requests at once. A load balancer spreads them over many identical application servers. Each server runs a Java web application whose container gives every request its own worker thread. Behind them sits a database tier holding seats and bookings. If one application server dies, the load balancer stops sending it traffic, and the others keep working. That only works smoothly if no user data is stuck in the memory of one particular server.',
  },
  internal: [
    'Step 1, DNS: the client turns the host name (api.example.com) into an IP address by asking a DNS resolver. The answer is cached for a while (TTL).',
    'Step 2, TCP: the client opens a TCP connection to that IP and port (80 for HTTP, 443 for HTTPS) with the three-way handshake (SYN, SYN-ACK, ACK).',
    'Step 3, TLS (for HTTPS): client and server agree on encryption keys and the client checks the server\'s certificate. From now on everything is encrypted.',
    'Step 4, HTTP: the client sends the request (method, path, headers, optional body) and waits. The server processes it and sends one response back on the same connection. The connection may be kept open for more requests (keep-alive).',
    'Inside Tomcat, an acceptor thread accepts the connection and a poller watches it (NIO). When a request arrives, it is handed to a worker thread from the connector\'s pool (maxThreads, default 200). That thread runs filters and the servlet, writes the response and returns to the pool.',
    'There is usually only ONE instance of each servlet. Many threads run its doGet() at the same time, so instance fields are shared between requests. Keep request data in local variables.',
    'If all 200 workers are busy, new connections wait in a queue (acceptCount, default 100). If that also fills, new connections are refused or time out. Spring Boot exposes these as server.tomcat.threads.max and server.tomcat.accept-count.',
    'HTTP is stateless: the server does not remember the previous request by itself. Login state is carried by a cookie (session id) or a token (JWT) that the client sends with each request.',
    'With several servers behind a load balancer, an HttpSession stored in one server\'s memory is not visible to the others. Solutions: sticky sessions, a shared session store (Spring Session with Redis or JDBC), or stateless tokens.',
  ],
  syntax: {
    code: `// Tiers in a typical Spring Boot system
//
//   [ Browser / Mobile app ]          presentation tier (client)
//            │  HTTPS (JSON)
//   [ Load balancer / Nginx ]
//        │            │
//   [ App server 1 ] [ App server 2 ]  application tier (Spring Boot on embedded Tomcat)
//        │            │
//   [        Database        ]         data tier (PostgreSQL / MySQL / Oracle)

// Tuning the server side in a classic Tomcat install: conf/server.xml
// <Connector port="8080" protocol="HTTP/1.1"
//            maxThreads="200" acceptCount="100" connectionTimeout="20000"/>

// The same settings in Spring Boot: application.properties
// server.port=8080
// server.tomcat.threads.max=200
// server.tomcat.accept-count=100
// spring.threads.virtual.enabled=true     (Spring Boot 3.2+ on Java 21: virtual threads)

// Making the session work behind a load balancer (Spring Session + Redis)
// Spring Boot 3 auto-configures Redis-backed sessions when spring-session-data-redis
// and a Redis connection (spring.data.redis.host=...) are present`,
    note: 'The runnable example registers its servlet programmatically with embedded Tomcat so that the server and several clients fit into one file. In a WAR you would map the servlet with @WebServlet("/price") or web.xml, and in Spring Boot you would write a @GetMapping method.',
  },
  example: {
    title: 'One embedded Tomcat server answering five clients at the same time',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class ClientServerDemo {
    public static class PriceServlet extends HttpServlet {
        static final Set<Integer> instances = ConcurrentHashMap.newKeySet();
        final AtomicInteger handled = new AtomicInteger();

        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            instances.add(System.identityHashCode(this));
            handled.incrementAndGet();
            String client = req.getParameter("client");
            int qty = Integer.parseInt(req.getParameter("qty"));
            resp.setContentType("text/plain");
            resp.getWriter().print(client + ": " + qty + " x 250 = " + (qty * 250));
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        PriceServlet servlet = new PriceServlet();
        Tomcat.addServlet(ctx, "price", servlet);
        ctx.addServletMappingDecoded("/price", "price");
        tomcat.start();
        int port = tomcat.getConnector().getLocalPort();
        System.out.println("Server ready, maxThreads = " + tomcat.getConnector().getProperty("maxThreads"));

        HttpClient client = HttpClient.newHttpClient();
        String[] clients = { "browser", "mobile-app", "partner-api", "admin-ui", "batch-job" };
        List<CompletableFuture<HttpResponse<String>>> futures = new ArrayList<>();
        for (int i = 0; i < clients.length; i++) {
            URI uri = URI.create("http://localhost:" + port + "/price?client=" + clients[i] + "&qty=" + (i + 1));
            futures.add(client.sendAsync(HttpRequest.newBuilder(uri).build(),
                                         HttpResponse.BodyHandlers.ofString()));
        }
        for (CompletableFuture<HttpResponse<String>> f : futures) {
            HttpResponse<String> r = f.join();   // wait, then print in a fixed order
            System.out.println(r.statusCode() + " " + r.body());
        }
        System.out.println("Requests handled: " + servlet.handled.get());
        System.out.println("Servlet instances used: " + PriceServlet.instances.size());
        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `Server ready, maxThreads = 200
200 browser: 1 x 250 = 250
200 mobile-app: 2 x 250 = 500
200 partner-api: 3 x 250 = 750
200 admin-ui: 4 x 250 = 1000
200 batch-job: 5 x 250 = 1250
Requests handled: 5
Servlet instances used: 1`,
    lineByLine: [
      { lines: '1-9', text: 'Servlet API (jakarta.servlet), embedded Tomcat, the JDK HTTP client and concurrency utilities.' },
      { lines: '12', text: 'PriceServlet is the server-side code. Tomcat creates threads; we create just one servlet object.' },
      { lines: '13', text: 'A thread-safe set that records the identity of the servlet object handling each request. Used only to prove there is one instance; the identity values themselves are never printed.' },
      { lines: '14', text: 'AtomicInteger is a thread-safe counter. A plain int++ here could lose updates, because several worker threads may run doGet at the same moment.' },
      { lines: '18-19', text: 'Record which servlet instance ran and count the request.' },
      { lines: '20-21', text: 'Each client sends its own name and quantity in the query string. These are local variables, so every request (thread) has its own copy.' },
      { lines: '22-23', text: 'Build an answer that depends only on this client\'s input.' },
      { lines: '28-32', text: 'Start building Tomcat: free port, default connector and a root context ("").' },
      { lines: '33-35', text: 'Register the single servlet instance under /price.' },
      { lines: '36-38', text: 'Start the server. getProperty("maxThreads") reads the connector\'s worker-pool size, which is 200 by default.' },
      { lines: '40-41', text: 'One HttpClient plays the part of five different clients: a browser, a mobile app, a partner system and so on.' },
      { lines: '43-47', text: 'sendAsync fires all five requests without waiting, so they can be in flight at the same time and be handled by different Tomcat worker threads.' },
      { lines: '48-51', text: 'join() waits for each response, in the order the requests were created. Printing only from the main thread, in a fixed order, keeps the output identical on every run even though the server handled the requests concurrently.' },
      { lines: '52-53', text: 'The server handled 5 requests with 1 servlet instance: the container shares one object across many threads.' },
      { lines: '54-55', text: 'Shut Tomcat down so the JVM exits. Tomcat logs go to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat starts on a free port; its connector has a worker pool of up to 200 threads. The program prints maxThreads = 200.',
    'The main thread sends five asynchronous GET requests, one per simulated client. Each opens or reuses a connection to the same server.',
    'Tomcat accepts the connections and hands each incoming request to a free worker thread. Several threads may run PriceServlet.doGet at the same moment.',
    'Each doGet reads its own query parameters into local variables, so browser gets 1 x 250 and batch-job gets 5 x 250. No answer is mixed up, even though the same servlet object is used.',
    'The shared counter is an AtomicInteger, so all 5 increments are kept.',
    'The main thread joins the futures in creation order and prints each status and body. The order of printing is fixed even though the order of server-side processing is not.',
    'Finally it prints 5 handled requests and 1 servlet instance, then stops Tomcat.',
  ],
  animation: 'threads',
  diagram: {
    title: 'Many clients, one server, one thread per request',
    ascii: `  CLIENTS (initiate)                         SERVER (responds)
 ┌───────────┐  GET /price?client=browser  ┌──────────────── Tomcat ─────────────────┐
 │ browser   │ ──────────────────────────▶ │ Acceptor ─▶ Poller ─▶ Worker pool (200) │
 ├───────────┤                             │             ┌────────┬────────┬───────┐ │
 │ mobile-app│ ──────────────────────────▶ │             │ exec-1 │ exec-2 │  ...  │ │
 ├───────────┤                             │             └───┬────┴───┬────┴───────┘ │
 │ partner   │ ──────────────────────────▶ │                 ▼        ▼              │
 └───────────┘                             │        ONE PriceServlet instance        │
       ▲                                   │        (shared by all threads)          │
       └──────── 200 "browser: 1 x 250" ───┤                                         │
                                           └─────────────────────────────────────────┘
  Connecting: DNS lookup ─▶ TCP handshake ─▶ TLS handshake (https) ─▶ HTTP request/response

  3-TIER:  Browser ──HTTP──▶ App server (Tomcat/Spring Boot) ──JDBC──▶ Database`,
  },
  mistakes: [
    { mistake: 'Storing per-request data (current user, form values) in servlet or @Controller instance fields.', fix: 'There is one instance shared by all threads, so users would see each other\'s data. Use local variables, request attributes or the session. Spring singletons (@Service, @RestController) have the same rule.' },
    { mistake: 'Expecting the server to push data to a browser over plain HTTP request/response.', fix: 'HTTP is client-initiated. For server push use WebSocket, Server-Sent Events, or polling.' },
    { mistake: 'Scaling to several servers while keeping login state in each server\'s in-memory HttpSession.', fix: 'Requests from the same user may land on another server and the session is "lost". Use sticky sessions, Spring Session (Redis/JDBC) or stateless JWT tokens.' },
    { mistake: 'Raising maxThreads to 2000 to "make the app faster" when requests are slow because of the database.', fix: 'More threads only add memory use and contention if the bottleneck is the DB pool (HikariCP defaults to 10 connections). Measure first; fix slow queries, size pools together, or consider virtual threads.' },
    { mistake: 'Making the database reachable directly from the browser tier.', fix: 'In a 3-tier design only the application tier talks to the database; the client talks only to the API.' },
  ],
  realTimeUsage: [
    'A Spring Boot service is the application tier: embedded Tomcat accepts HTTP requests, controllers call services, and Spring Data JPA talks to the database tier.',
    'Spring Boot exposes Tomcat\'s pool settings as server.tomcat.threads.max (default 200), server.tomcat.threads.min-spare and server.tomcat.accept-count.',
    'Since Spring Boot 3.2 on Java 21, spring.threads.virtual.enabled=true makes Tomcat run requests on virtual threads, which lets blocking code handle many more concurrent requests.',
    'Kubernetes or a cloud load balancer (AWS ALB, Nginx Ingress) spreads traffic across several identical pods; Spring Session with Redis or JWT-based security keeps users logged in no matter which pod answers.',
    'Microservices are client-server too: an Order service is a client of the Payment service, often calling it with RestClient, WebClient or OpenFeign.',
  ],
  interview: [
    {
      q: 'Explain 2-tier vs 3-tier architecture.',
      a: 'In 2-tier, the client talks directly to the database (an old desktop app with JDBC connections to Oracle). Business logic sits in the client, every client needs DB credentials and scaling is hard. In 3-tier, a presentation tier (browser or mobile app) talks to an application tier (Tomcat or Spring Boot holding business logic), which alone talks to the data tier (database). This centralises rules and security and lets each tier scale independently. N-tier adds more layers such as a load balancer, cache (Redis) or message broker (Kafka).',
      followUps: ['Where does a Spring @Service class live in this picture?', 'What is a thin client vs a thick client?'],
    },
    {
      q: 'How does Tomcat handle many requests at the same time?',
      a: 'The connector accepts connections and, for each request, takes a worker thread from a pool (maxThreads, default 200). That thread runs the filter chain and the servlet and then returns to the pool. When all workers are busy, connections wait in the accept queue (acceptCount, default 100). Servlets are normally singletons, so many threads execute the same doGet at once; servlet code must therefore be thread-safe and keep request state in local variables.',
      followUps: ['What happens when the 201st request comes in?', 'How do virtual threads change this model?', 'Why is a servlet instance field dangerous?'],
    },
    {
      q: 'What does "HTTP is stateless" mean, and how do applications still remember logged-in users?',
      a: 'Each HTTP request is independent: the protocol itself does not link it to earlier requests. Applications add state on top: the server creates a session and sends its id in a cookie (JSESSIONID), and the browser sends that cookie back each time; or the server issues a signed token (JWT) that the client sends in the Authorization header. Statelessness makes horizontal scaling easy as long as session data is either shared or not kept on the server.',
      followUps: ['Why do in-memory sessions break behind a load balancer?', 'What are sticky sessions and their downsides?'],
    },
    {
      q: 'What happens, step by step, when you type https://api.example.com/orders in a browser?',
      a: 'The browser resolves api.example.com to an IP with DNS. It opens a TCP connection to port 443 (three-way handshake), then performs the TLS handshake and validates the certificate. It sends an HTTP GET /orders request with headers such as Host, Accept and cookies. A load balancer may forward it to one of several servers; there Tomcat assigns a worker thread, runs filters and DispatcherServlet, which calls the controller. The response (status, headers, JSON or HTML body) travels back, and the browser renders it or hands it to JavaScript. The connection is kept alive for later requests.',
      followUps: ['Where can caching happen along this path?', 'What does the TLS handshake protect against?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In the client-server model, who starts a normal HTTP exchange?',
      options: ['The client sends a request', 'The server sends a response first', 'The database', 'Both start at the same time'], answer: 0,
      explanation: 'HTTP is client-initiated: the server only replies to requests it receives.',
      whyWrong: ['', 'A server never sends an HTTP response without a request.', 'The database is behind the application server and never talks to the browser.', 'There is always a requester and a responder.'],
    },
    {
      difficulty: 'BASIC', question: 'In a classic 3-tier web application, which tier runs Tomcat or Spring Boot?',
      options: ['Presentation tier', 'Data tier', 'Network tier', 'Application (business) tier'], answer: 3,
      explanation: 'The application tier holds business logic and sits between the browser (presentation) and the database (data).',
      whyWrong: ['The presentation tier is the browser or mobile app.', 'The data tier is the database.', 'There is no standard "network tier" in the 3-tier model.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which is the best example of a thin client?',
      options: ['A desktop accounting program with its own local database', 'A web browser showing an online banking site', 'A video game that runs fully offline', 'A compiler'], answer: 1,
      explanation: 'A thin client does little processing itself; the server does most of the work. A browser displaying server data is the classic thin client.',
      whyWrong: ['That is a thick (fat) client.', '', 'An offline game is not a client of any server.', 'A compiler is not a client in this sense.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What is the default maximum number of request-processing (worker) threads of a Tomcat HTTP connector?',
      options: ['10', '50', '200', 'Unlimited'], answer: 2,
      explanation: 'maxThreads defaults to 200 in Tomcat, and Spring Boot\'s server.tomcat.threads.max also defaults to 200. (The example prints it.)',
      whyWrong: ['10 is HikariCP\'s default pool size, not Tomcat\'s.', 'Not a Tomcat default.', '', 'The pool is bounded; extra connections wait in the accept queue.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The servlet below is registered by class name and receives three GET requests. What is printed on the server console?',
      code: `public class Counted extends HttpServlet {
    public Counted() { System.out.println("created"); }
    public void init() { System.out.println("init"); }
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        System.out.println("doGet");
        resp.getWriter().print("ok");
    }
}`,
      options: ['created, init, doGet, doGet, doGet', 'created, init, doGet printed three times each', 'doGet, doGet, doGet', 'created, doGet, created, doGet, created, doGet'], answer: 0,
      explanation: 'The container creates ONE instance (lazily, on the first request unless load-on-startup is set) and calls init() once. Each request then calls doGet on that same instance. (Verified on Tomcat 11.)',
      whyWrong: ['', 'The constructor and init() run only once per servlet declaration.', 'The constructor and init() also run, once, before the first doGet.', 'A new instance per request is not how servlets work.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'An app runs on two servers behind a round-robin load balancer and keeps login data in HttpSession (in memory). Users complain they are randomly logged out. What is the best fix?',
      options: ['Increase maxThreads', 'Use HTTP/2', 'Make the session id cookie longer', 'Use sticky sessions or a shared session store such as Spring Session with Redis'], answer: 3,
      explanation: 'Each server has its own memory, so a request routed to the other server finds no session. Sticky sessions or a shared store (or stateless tokens) fix it.',
      whyWrong: ['Threads are unrelated to where the session lives.', 'The protocol version does not share memory between servers.', 'The id is fine; the data behind it is on the other machine.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'In what order do these happen when a browser first opens https://example.com/home?',
      options: ['TCP handshake → DNS lookup → HTTP request → TLS handshake', 'DNS lookup → TCP handshake → TLS handshake → HTTP request', 'TLS handshake → DNS lookup → TCP handshake → HTTP request', 'HTTP request → DNS lookup → TCP handshake → TLS handshake'], answer: 1,
      explanation: 'You need the IP (DNS) before connecting (TCP), you need a connection before negotiating encryption (TLS), and only then is the HTTP request sent, encrypted.',
      whyWrong: ['You cannot connect before you know the IP address.', '', 'TLS runs over an already open TCP connection.', 'The HTTP request is the last step.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A servlet keeps "private int visits;" and does visits++ in doGet. 1000 requests arrive concurrently. What is the final value?',
      options: ['Always exactly 1000', 'Always 1, because each request gets a new servlet', 'Unpredictable, possibly less than 1000, because one instance is shared by many threads', 'A compile error, because servlets cannot have fields'], answer: 2,
      explanation: 'visits++ is read-modify-write and not atomic. With many threads on one instance, updates can be lost. Use AtomicInteger (as the example does) or, better, avoid mutable servlet fields.',
      whyWrong: ['Lost updates make exactly 1000 not guaranteed.', 'The container uses one instance, not one per request.', '', 'Fields compile fine; they are just not thread-safe.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'All 200 Tomcat worker threads are busy waiting on slow database calls. What happens to new requests first?',
      options: ['Tomcat creates unlimited new threads', 'They are rejected immediately with 404', 'Tomcat restarts automatically', 'Connections wait in the accept queue (acceptCount, default 100) until a thread is free; beyond that they are refused or time out'], answer: 3,
      explanation: 'Extra connections queue up to acceptCount. Long waits show up as timeouts for clients. The real fix is usually the slow dependency, not just more threads.',
      whyWrong: ['maxThreads is a hard upper bound.', '404 means "not found" and is unrelated to load.', 'Tomcat does not restart under load.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why are stateless REST services easier to scale horizontally?',
      options: ['Any instance can serve any request, so the load balancer can route freely and instances can be added or removed', 'They use less CPU per request', 'They do not need a database', 'They only support GET requests'], answer: 0,
      explanation: 'With no user state in server memory, every instance is interchangeable. State lives in the client (token) or in shared stores (database, Redis).',
      whyWrong: ['', 'CPU cost is not the point; interchangeability is.', 'Stateless services still use databases.', 'Statelessness is unrelated to which HTTP methods are allowed.'],
    },
  ],
  keyDefinitions: [
    { term: 'Client', meaning: 'The program that starts the exchange by sending a request (browser, mobile app, another service).' },
    { term: 'Server', meaning: 'The program that listens on a host and port and answers requests.' },
    { term: '3-tier architecture', meaning: 'Presentation (UI) → application (business logic) → data (database).' },
    { term: 'Thin client', meaning: 'A client that mostly displays data and leaves processing to the server (a browser).' },
    { term: 'Thick client', meaning: 'A client that does much of the processing and may store data locally (desktop app).' },
    { term: 'Stateless', meaning: 'Each request carries everything needed; the server does not rely on memory of earlier requests.' },
    { term: 'Load balancer', meaning: 'Component that spreads incoming requests across several identical servers.' },
    { term: 'Thread-per-request', meaning: 'The container runs each request on its own worker thread taken from a pool.' },
  ],
  importantNotes: [
    'HTTP is request/response and client-initiated; server push needs WebSocket or SSE.',
    'Tomcat defaults: maxThreads 200, acceptCount 100, port 8080.',
    'One servlet instance serves all requests concurrently: never keep request data in instance fields.',
    'In-memory HttpSession + several servers = problem. Use sticky sessions, Spring Session or tokens.',
    'Connecting order: DNS → TCP → TLS (for HTTPS) → HTTP.',
  ],
  quickRevision: [
    'Client asks, server answers.',
    '2-tier: client ↔ DB. 3-tier: browser ↔ app server ↔ DB. N-tier adds LB, cache, broker.',
    'Thin client = browser; thick client = desktop app with local logic.',
    'Tomcat: acceptor → poller → worker thread (max 200) → filters → servlet.',
    'Scale out with a load balancer; keep servers stateless.',
  ],
}
