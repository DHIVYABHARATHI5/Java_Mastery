import type { Lesson } from '../types'

export const filters: Lesson = {
  slug: 'm11-filters',
  javaVersion: 'Jakarta Servlet 6.x (Tomcat 10.1 / 11)',
  readMinutes: 22,
  kidExplanation:
    'Think of going into a cinema. Before you reach your seat you pass several checks in a line: first a person writes down that you came in, then a guard checks your ticket, then someone gives you 3D glasses. If you have no ticket, the guard stops you right there and you never reach the seat. After the movie, you walk back out past the same people in reverse order, and they can do something then too, like taking the glasses back. Filters are those people standing in a line in front of a servlet. Each one can look at you on the way in, stop you, or let you go to the next one, and can do something again on the way out.',
  simplerExplanation:
    'A water purifier with several layers: sand, then charcoal, then a UV lamp. Water passes through every layer in a fixed order before it reaches your glass, and any layer can block dirt from going further. Another example: an airport. Check-in, then security, then the boarding gate. Each step can stop you (no passport → you never reach the plane). The plane is the servlet; the steps are filters; the order of the steps is the order in which the filters are mapped.',
  definition:
    'A filter is a component that implements jakarta.servlet.Filter and runs before and after a servlet for the URLs it is mapped to. Its doFilter(request, response, chain) method can inspect or change the request, decide to stop processing (by writing a response and not calling chain.doFilter), or pass control to the next filter (or finally the servlet) by calling chain.doFilter(request, response). Code after chain.doFilter runs on the way back, after the servlet has finished. The container also calls init(FilterConfig) once and destroy() once, like a servlet.',
  why: [
    'Cross-cutting concerns (logging, authentication, CORS, compression, character encoding, request IDs, timing) apply to many URLs. Putting them in a filter avoids copying the same code into every servlet.',
    'A filter can reject a request before any business code runs, which is how security layers work. Spring Security is entirely a chain of servlet filters.',
    'Filters can wrap the request or response (HttpServletRequestWrapper / HttpServletResponseWrapper) to change what the servlet sees or writes, for example to cache a body for logging or to gzip the output.',
    'Filter order matters: if logging runs after authentication, rejected requests are never logged. Interviewers often ask how ordering is decided.',
    'Every Spring Boot app already runs several filters (CharacterEncodingFilter, FormContentFilter, RequestContextFilter, Spring Security\'s chain). Knowing the mechanism explains their behaviour.',
  ],
  realWorld: {
    title: 'An office building entrance',
    text: 'At an office entrance, the reception desk logs every visitor (logging filter), a guard checks the ID card and sends people without one away immediately (authentication filter returning 401), and a helper pins a visitor badge on everyone who gets in (CORS or response-header filter). Only then does the visitor reach the meeting room (the servlet). On the way out, the guard notes the exit time (code after chain.doFilter). A different floor might have only the reception desk and no guard: filters are mapped to URL patterns, so each path gets its own set of checks.',
  },
  internal: [
    'For each request, Tomcat\'s StandardWrapperValve builds an ApplicationFilterChain: it walks the filter mappings in the order they were declared and adds every filter whose URL pattern (or servlet name) matches the request and whose dispatcher type matches. The servlet is put at the end of the chain.',
    'chain.doFilter(req, resp) simply calls the next filter\'s doFilter, or service() of the servlet if no filters are left. So the call stack looks like logging → cors → auth → servlet, and returning unwinds it in reverse: servlet returns → auth continues → cors continues → logging continues. That is why the "after" lines in the example come out in reverse order.',
    'If a filter does not call chain.doFilter, nothing further down runs, including the servlet. It must then write a response itself, e.g. resp.sendError(401) or resp.setStatus(401).',
    'Ordering: in web.xml, filters run in the order of their <filter-mapping> elements (URL-pattern mappings first, then <servlet-name> mappings). @WebFilter has no ordering attribute, so the order between annotated filters is not defined by the specification; use web.xml or programmatic registration when order matters. In Spring Boot you control it with @Order / Ordered or FilterRegistrationBean.setOrder.',
    'Filter URL patterns use the same syntax as servlets (/*, /api/*, *.css, exact paths), but unlike servlets, EVERY matching filter runs, not just the best match.',
    'Dispatcher types decide which kind of dispatch a filter sees: REQUEST (a normal client request, the default), FORWARD, INCLUDE, ERROR (the container\'s error page dispatch) and ASYNC. A filter mapped only to REQUEST does not run again when a servlet forwards to a JSP.',
    'One filter instance per filter declaration, shared by all threads, exactly like servlets. Keep per-request data in local variables or request attributes, never in filter fields.',
    'Request bodies are streams and can be read only once. A logging filter that reads the body must wrap the request (Spring\'s ContentCachingRequestWrapper) so the servlet can still read it.',
  ],
  syntax: {
    code: `// ---- How you'd write it in a WAR deployed to Tomcat (annotation style) ----
@WebFilter(urlPatterns = "/api/*",
           dispatcherTypes = {DispatcherType.REQUEST},       // the default
           initParams = @WebInitParam(name = "user", value = "asha"))
public class AuthFilter implements Filter {

    @Override
    public void init(FilterConfig config) { /* once */ }     // default method since Servlet 4.0

    @Override
    public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain)
            throws IOException, ServletException {
        // BEFORE: runs on the way in
        if (!allowed((HttpServletRequest) req)) {
            ((HttpServletResponse) resp).sendError(401);     // stop: do NOT call the chain
            return;
        }
        chain.doFilter(req, resp);                           // next filter or the servlet
        // AFTER: runs on the way out (servlet has finished)
    }

    @Override
    public void destroy() { /* once */ }                     // default method since Servlet 4.0
}

<!-- WEB-INF/web.xml : the ORDER of <filter-mapping> elements is the chain order -->
<filter>
  <filter-name>logging</filter-name>
  <filter-class>com.shop.LoggingFilter</filter-class>
</filter>
<filter>
  <filter-name>auth</filter-name>
  <filter-class>com.shop.AuthFilter</filter-class>
</filter>
<filter-mapping>
  <filter-name>logging</filter-name>
  <url-pattern>/*</url-pattern>
</filter-mapping>
<filter-mapping>
  <filter-name>auth</filter-name>
  <url-pattern>/api/*</url-pattern>
  <dispatcher>REQUEST</dispatcher>
</filter-mapping>

// ---- Spring Boot ----
@Component
@Order(1)                                                    // lower runs first
public class RequestIdFilter extends OncePerRequestFilter {  // runs once even on forwards
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse resp,
                                    FilterChain chain) throws ServletException, IOException {
        resp.setHeader("X-Request-Id", UUID.randomUUID().toString());
        chain.doFilter(req, resp);
    }
}`,
    note: 'In Servlet 4.0+ init and destroy are default methods, so you only have to implement doFilter. The runnable example registers its filters programmatically (FilterDef + FilterMap) only so that it runs as a single file; the order of addFilterMap calls plays the role of the <filter-mapping> order.',
  },
  example: {
    title: 'Three filters, one servlet: watching the chain on a real embedded Tomcat',
    code: `import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import org.apache.tomcat.util.descriptor.web.FilterDef;
import org.apache.tomcat.util.descriptor.web.FilterMap;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.util.*;

public class FilterChainDemo {
    static final List<String> TRACE = Collections.synchronizedList(new ArrayList<>());

    public static class LoggingFilter implements Filter {
        @Override
        public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain)
                throws IOException, ServletException {
            HttpServletRequest http = (HttpServletRequest) req;
            TRACE.add("logging: before " + http.getMethod() + " " + http.getRequestURI());
            long start = System.nanoTime();
            chain.doFilter(req, resp);                     // pass control down the chain
            long tookNanos = System.nanoTime() - start;    // a real app would log this
            TRACE.add("logging: after, status " + ((HttpServletResponse) resp).getStatus());
        }
    }

    public static class CorsFilter implements Filter {
        @Override
        public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain)
                throws IOException, ServletException {
            TRACE.add("cors: add header");
            ((HttpServletResponse) resp).setHeader("Access-Control-Allow-Origin", "https://shop.example");
            chain.doFilter(req, resp);
            TRACE.add("cors: after");
        }
    }

    public static class AuthFilter implements Filter {
        private String requiredUser;

        @Override
        public void init(FilterConfig config) {
            requiredUser = config.getInitParameter("user");
        }

        @Override
        public void doFilter(ServletRequest req, ServletResponse resp, FilterChain chain)
                throws IOException, ServletException {
            String user = ((HttpServletRequest) req).getHeader("X-User");
            if (!requiredUser.equals(user)) {
                TRACE.add("auth: REJECTED, chain stops here");
                ((HttpServletResponse) resp).sendError(HttpServletResponse.SC_UNAUTHORIZED);
                return;                                    // servlet never runs
            }
            TRACE.add("auth: ok");
            chain.doFilter(req, resp);
        }
    }

    public static class OrdersServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            TRACE.add("servlet: doGet");
            resp.getWriter().print("orders for " + req.getHeader("X-User"));
        }
    }

    static void addFilter(Context ctx, String name, Filter filter, String urlPattern, String user) {
        FilterDef def = new FilterDef();
        def.setFilterName(name);
        def.setFilter(filter);
        if (user != null) def.addInitParameter("user", user);
        ctx.addFilterDef(def);
        FilterMap map = new FilterMap();
        map.setFilterName(name);
        map.addURLPattern(urlPattern);
        ctx.addFilterMap(map);                             // mapping order = chain order
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        addFilter(ctx, "logging", new LoggingFilter(), "/*", null);
        addFilter(ctx, "cors", new CorsFilter(), "/api/*", null);
        addFilter(ctx, "auth", new AuthFilter(), "/api/*", "asha");
        Tomcat.addServlet(ctx, "orders", new OrdersServlet());
        ctx.addServletMapping("/api/orders", "orders");
        tomcat.start();

        String url = "http://localhost:" + tomcat.getConnector().getLocalPort() + "/api/orders";
        HttpClient client = HttpClient.newHttpClient();
        send(client, HttpRequest.newBuilder(URI.create(url)).header("X-User", "asha").build());
        send(client, HttpRequest.newBuilder(URI.create(url)).build());

        tomcat.stop();
        tomcat.destroy();
    }

    static void send(HttpClient client, HttpRequest request) throws Exception {
        TRACE.clear();
        HttpResponse<String> r = client.send(request, HttpResponse.BodyHandlers.ofString());
        System.out.println("=== " + (request.headers().firstValue("X-User").isPresent()
                ? "with X-User" : "without X-User") + " ===");
        TRACE.forEach(t -> System.out.println("  " + t));
        System.out.println("  -> " + r.statusCode() + ", CORS header: "
                + r.headers().firstValue("Access-Control-Allow-Origin").orElse("-"));
        if (r.statusCode() == 200) System.out.println("  -> body: " + r.body());
    }
}`,
    output: `=== with X-User ===
  logging: before GET /api/orders
  cors: add header
  auth: ok
  servlet: doGet
  cors: after
  logging: after, status 200
  -> 200, CORS header: https://shop.example
  -> body: orders for asha
=== without X-User ===
  logging: before GET /api/orders
  cors: add header
  auth: REJECTED, chain stops here
  cors: after
  logging: after, status 401
  -> 401, CORS header: https://shop.example`,
    lineByLine: [
      { lines: '13', text: 'A synchronized list where filters and the servlet record what they did. main prints it after each response arrives, so the output never mixes lines from different threads.' },
      { lines: '15-26', text: 'LoggingFilter: records a line before calling chain.doFilter and another after it. It also measures the time taken, as a real access-log filter would, but does not print it because timings change on every run.' },
      { lines: '23', text: 'chain.doFilter hands control to the next filter. This one call is where the rest of the request (other filters + servlet) happens.' },
      { lines: '28-37', text: 'CorsFilter: adds Access-Control-Allow-Origin before the chain continues. Headers must be set before the servlet writes the body, otherwise the response may already be committed.' },
      { lines: '39-46', text: 'AuthFilter reads its configuration once in init(FilterConfig), just like a servlet reads ServletConfig.' },
      { lines: '48-58', text: 'If the X-User header is not the expected user, the filter sends 401 and returns WITHOUT calling chain.doFilter, so the servlet never runs. (A simple header check stands in for real token validation here.)' },
      { lines: '61-67', text: 'The servlet only does business work. It knows nothing about logging, CORS or authentication.' },
      { lines: '69-79', text: 'Programmatic registration: FilterDef is the <filter> element, FilterMap is the <filter-mapping> element. Each addFilterMap call appends to the end of the list, so the call order is the chain order.' },
      { lines: '87-89', text: 'logging is mapped to /* (every URL); cors and auth only to /api/*. For /api/orders all three match, so the chain is logging → cors → auth → servlet.' },
      { lines: '96-97', text: 'Two real requests: one with the header, one without.' },
      { lines: '103-112', text: 'send() clears the trace, sends the request, and prints the trace followed by the status, the CORS header and (if 200) the body. Tomcat logs to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat starts with three filter definitions and mappings (logging on /*, cors and auth on /api/*) and one servlet on /api/orders.',
    'Request 1 (X-User: asha): Tomcat builds the chain [logging, cors, auth, OrdersServlet] for /api/orders.',
    'logging records "before" and calls chain.doFilter → cors adds the header and calls chain.doFilter → auth checks the header, records "ok" and calls chain.doFilter → the servlet writes the body.',
    'The servlet returns; auth has no "after" code; cors records "after"; logging records "after" with status 200. The stack unwinds in reverse order.',
    'Request 2 (no header): logging and cors run as before, but auth sends 401 and returns without calling the chain. The servlet line never appears.',
    'The stack still unwinds: cors "after", logging "after, status 401". The CORS header is present on the 401 response too, because cors set it before auth ran.',
    'Tomcat stops; each filter\'s destroy() would be called once.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'The filter chain as nested calls (request in, response out)',
    ascii: ` Browser        LoggingFilter      CorsFilter        AuthFilter       OrdersServlet
                    (/*)             (/api/*)          (/api/*)
    │ GET /api/orders │                 │                 │                 │
    │────────────────▶│ before          │                 │                 │
    │                 │ doFilter ──────▶│ add CORS header │                 │
    │                 │                 │ doFilter ──────▶│ X-User ok? yes  │
    │                 │                 │                 │ doFilter ──────▶│ doGet()
    │                 │                 │                 │◀──── return ────│
    │                 │                 │◀──── return ────│ (no after code) │
    │                 │◀──── return ────│ after           │                 │
    │◀──── 200 ───────│ after (200)     │                 │                 │

 Without X-User:
    │────────────────▶│ before          │                 │                 │
    │                 │ doFilter ──────▶│ add CORS header │                 │
    │                 │                 │ doFilter ──────▶│ sendError(401)  │
    │                 │                 │                 │ return; servlet │
    │                 │                 │◀──── return ────│ never runs      │
    │                 │◀──── return ────│ after           │                 │
    │◀──── 401 ───────│ after (401)     │                 │                 │

 Spring Security inside the same chain:
   ... ─▶ DelegatingFilterProxy ("springSecurityFilterChain")
            └─▶ FilterChainProxy (Spring bean)
                  └─▶ SecurityFilterChain: CorsFilter, CsrfFilter,
                      BearerTokenAuthenticationFilter, ..., AuthorizationFilter
   ... ─▶ DispatcherServlet ─▶ @RestController`,
  },
  mistakes: [
    { mistake: 'Forgetting to call chain.doFilter(req, resp) in a filter that should let the request through.', fix: 'The servlet never runs and the client gets an empty 200 response. Every path through doFilter must either call the chain or write a complete response.' },
    { mistake: 'Calling chain.doFilter and then also sending an error or redirect afterwards.', fix: 'By then the servlet has usually written and committed the response, so sendError/sendRedirect throw IllegalStateException. Decide before calling the chain.' },
    { mistake: 'Setting response headers in the "after" part of a filter.', fix: 'If the servlet already flushed the body, headers can no longer be added. Set headers before chain.doFilter, or wrap the response.' },
    { mistake: 'Relying on the order of several @WebFilter-annotated filters.', fix: 'The spec does not define it. Use <filter-mapping> order in web.xml, programmatic registration, or @Order/FilterRegistrationBean in Spring Boot.' },
    { mistake: 'Reading the request body in a logging filter.', fix: 'The servlet then finds an empty stream. Wrap the request (e.g. ContentCachingRequestWrapper) and log from the cached copy.' },
    { mistake: 'Writing a Spring Security-style check in a plain filter registered as a @Component without thinking about order.', fix: 'Spring Boot registers @Component filters for all URLs; give them an explicit order relative to Spring Security (its filter chain proxy is registered with order -100 by default).' },
  ],
  realTimeUsage: [
    'Spring Security is a chain of servlet filters: Spring Boot registers a DelegatingFilterProxy named springSecurityFilterChain, which delegates to the FilterChainProxy bean, which picks a SecurityFilterChain (CorsFilter, CsrfFilter, authentication filters such as BearerTokenAuthenticationFilter, ExceptionTranslationFilter, AuthorizationFilter...) based on the request.',
    'Spring\'s OncePerRequestFilter is the usual base class for custom filters (JWT parsing, request-ID/MDC logging). It guarantees one execution per request even when the request is forwarded or dispatched again for errors or async.',
    'Spring Boot auto-registers CharacterEncodingFilter (UTF-8), FormContentFilter and RequestContextFilter; Actuator adds a ServerHttpObservationFilter for HTTP metrics and tracing.',
    'Teams add filters for correlation IDs (put a request ID in the SLF4J MDC so every log line of a request can be traced), for rate limiting (e.g. Bucket4j), and for adding security headers.',
    'Response compression in Spring Boot is usually done by Tomcat itself (server.compression.enabled=true) rather than a filter, but older apps used a GZIP filter that wrapped the response output stream.',
    'Spring MVC HandlerInterceptors look similar but run inside the DispatcherServlet, after all servlet filters, and know which controller method was chosen. Filters run earlier and also see requests that never reach Spring MVC.',
  ],
  interview: [
    {
      q: 'What is a servlet filter, and what is chain.doFilter for?',
      a: 'A filter is a reusable component that runs around a servlet for the URLs it is mapped to. doFilter(req, resp, chain) runs for each matching request. Code before chain.doFilter runs on the way in; chain.doFilter passes control to the next filter or, at the end, the servlet; code after it runs on the way out. If the filter does not call chain.doFilter, the request stops there, so the filter must write the response itself (for example a 401).',
      followUps: ['What happens if you call chain.doFilter twice?', 'How do you change the request body a servlet sees?', 'How many filter instances does the container create?'],
    },
    {
      q: 'How is the order of filters decided?',
      a: 'In web.xml, by the order of the <filter-mapping> elements (URL-pattern mappings before servlet-name mappings). Every matching filter runs, in that order, on the way in, and in reverse order on the way out. The order of annotated @WebFilter filters is not specified. In Spring Boot you use @Order on a filter bean or FilterRegistrationBean.setOrder; lower values run first.',
      followUps: ['Where does Spring Security sit in that order?', 'Why does @WebFilter not have an order attribute?'],
    },
    {
      q: 'What is the difference between a filter and a Spring HandlerInterceptor?',
      a: 'A filter is a Servlet API component managed by the servlet container (or registered by Spring Boot) that runs before the DispatcherServlet and works with raw requests and responses for any URL, including static files and errors. A HandlerInterceptor is a Spring MVC component that runs inside the DispatcherServlet, around a specific handler: preHandle, postHandle (after the controller, before the view) and afterCompletion. It knows the chosen handler method. Use filters for security, encoding, CORS and logging of everything; use interceptors for controller-specific logic.',
      followUps: ['Can an interceptor stop a request?', 'Which one runs first?'],
    },
    {
      q: 'How does Spring Security plug into the servlet container?',
      a: 'Through one servlet filter. Spring Boot registers a DelegatingFilterProxy (named springSecurityFilterChain) with the container. It delegates to a Spring bean, FilterChainProxy, which holds one or more SecurityFilterChains, each a list of Spring Security filters selected by request matcher. So authentication, CSRF protection and authorization all happen before the request reaches the DispatcherServlet.',
      followUps: ['Why is a DelegatingFilterProxy needed instead of registering the filters directly?', 'What does OncePerRequestFilter guarantee?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method of a filter runs for every matching request?',
      options: ['init()', 'doFilter()', 'service()', 'destroy()'], answer: 1,
      explanation: 'doFilter runs per request. init and destroy run once.',
      whyWrong: ['init runs once.', '', 'service belongs to servlets.', 'destroy runs once at shutdown.'],
    },
    {
      difficulty: 'BASIC', question: 'What does a filter do to let the request continue to the next filter or the servlet?',
      options: ['return true', 'Call servlet.service() directly', 'Call chain.doFilter(request, response)', 'Throw a ServletException'], answer: 2,
      explanation: 'chain.doFilter passes control down the chain.',
      whyWrong: ['doFilter returns void; a return value means nothing.', 'Filters do not call servlets directly; the chain does.', '', 'An exception aborts the request.'],
    },
    {
      difficulty: 'BASIC', question: 'Which is a typical use of a filter?',
      options: ['Checking authentication for every /api/* request', 'Defining a JPA entity', 'Creating a database table', 'Compiling JSP pages'], answer: 0,
      explanation: 'Cross-cutting checks such as authentication, logging and CORS are classic filter jobs.',
      whyWrong: ['', 'Entities are JPA classes, unrelated to filters.', 'That is DDL in the database.', 'JSP compilation is done by Jasper, not filters.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Filters A then B are mapped (in that order) to /*. Each prints "A-in"/"B-in" before chain.doFilter and "A-out"/"B-out" after it. The servlet prints "S". What is printed?',
      code: `// A.doFilter
System.out.print("A-in ");  chain.doFilter(req, resp);  System.out.print("A-out ");
// B.doFilter
System.out.print("B-in ");  chain.doFilter(req, resp);  System.out.print("B-out ");`,
      options: ['A-in B-in S A-out B-out', 'A-in A-out B-in B-out S', 'A-in B-in S B-out A-out', 'B-in A-in S A-out B-out'], answer: 2,
      explanation: 'The chain is nested calls: A calls B, B calls the servlet, then B finishes, then A. The lesson\'s runnable example shows the same reverse order for the "after" lines.',
      whyWrong: ['B finishes before A, since A is waiting for B\'s call to return.', 'The "out" parts run only after the chain returns.', '', 'A was mapped first, so it runs first.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'An auth filter sends 401 and returns without calling chain.doFilter. Which statement is true?',
      options: ['The servlet still runs, but its output is discarded', 'The servlet does not run, and filters earlier in the chain still execute their "after" code', 'All filters after this one still run', 'The container retries the chain'], answer: 1,
      explanation: 'Nothing after the auth filter runs, but the earlier filters are waiting inside their chain.doFilter calls, so their remaining code runs when control returns. In the example, cors and logging print "after" for the 401.',
      whyWrong: ['The servlet is never called.', '', 'Later filters are reached only through chain.doFilter.', 'There is no retry.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A filter is mapped to /app/* with only DispatcherType.REQUEST. A servlet at /app/home forwards to /app/view.jsp. How many times does the filter run for that one client request?',
      options: ['Once', 'Twice', 'Never', 'Three times'], answer: 0,
      explanation: 'The filter runs for the original REQUEST dispatch. The forward is a FORWARD dispatch, which this mapping does not include.',
      whyWrong: ['', 'It would run twice only if FORWARD were also mapped.', 'The original request matches /app/*.', 'There are only two dispatches here, and only one is mapped.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What does Spring\'s OncePerRequestFilter add over a plain Filter?',
      options: ['It makes the filter thread-safe', 'It runs the filter only for the first request after start-up', 'It guarantees doFilterInternal runs once per request, even across forwards, error dispatches and async dispatches', 'It automatically orders the filter first'], answer: 2,
      explanation: 'It marks the request with an "already filtered" attribute and skips re-execution on later dispatches of the same request.',
      whyWrong: ['Thread safety is still your job.', 'It runs for every request, once each.', '', 'Order still comes from @Order or registration.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A logging filter reads the whole request body with req.getInputStream() before calling chain.doFilter. What does a @RequestBody controller then see?',
      options: ['The same body, streams are re-readable', 'An empty body, causing an error such as "Required request body is missing"', 'The body in upper case', 'Nothing changes because Spring caches every body'], answer: 1,
      explanation: 'The input stream can be consumed once. Wrap the request (e.g. ContentCachingRequestWrapper or a custom wrapper that buffers the bytes) before reading it.',
      whyWrong: ['Servlet input streams are not re-readable.', '', 'Reading does not transform data.', 'Spring does not cache bodies unless you add a caching wrapper.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does Spring Security integrate with the servlet container?',
      options: ['It replaces Tomcat\'s connector', 'It is a HandlerInterceptor inside DispatcherServlet', 'It is a servlet mapped to /login', 'Through a DelegatingFilterProxy servlet filter that delegates to the FilterChainProxy bean and its SecurityFilterChains'], answer: 3,
      explanation: 'The container sees one filter; Spring then runs its own ordered list of security filters before DispatcherServlet.',
      whyWrong: ['The connector is untouched.', 'Security runs before DispatcherServlet, as filters.', 'The login page is just one endpoint; security covers every request.', ''],
    },
    {
      difficulty: 'INTERVIEW', question: 'You need to add an X-Request-Id header to every response and put the ID in the logging MDC, including for requests that fail Spring Security. Where do you put the code?',
      options: ['In a servlet filter (e.g. OncePerRequestFilter) ordered before Spring Security\'s filter chain', 'In every @RestController method', 'In a HandlerInterceptor', 'In a @ControllerAdvice'], answer: 0,
      explanation: 'Only a filter that runs before Spring Security sees requests that security rejects. Interceptors and controller advice run inside DispatcherServlet, which rejected requests never reach.',
      whyWrong: ['', 'Duplicated code, and rejected requests never reach controllers.', 'Interceptors run after security, inside DispatcherServlet.', 'Controller advice handles exceptions from controllers only.'],
    },
  ],
  keyDefinitions: [
    { term: 'Filter', meaning: 'jakarta.servlet.Filter: runs around servlets for matching URLs; can modify, pass on, or stop a request.' },
    { term: 'FilterChain', meaning: 'Ordered list of matching filters plus the target servlet; chain.doFilter calls the next element.' },
    { term: 'FilterConfig', meaning: 'Per-filter configuration: filter name, init parameters, ServletContext.' },
    { term: 'Dispatcher type', meaning: 'REQUEST, FORWARD, INCLUDE, ERROR or ASYNC: which kinds of dispatch a filter mapping applies to.' },
    { term: 'DelegatingFilterProxy', meaning: 'A servlet filter that forwards to a Spring bean filter (FilterChainProxy for Spring Security).' },
    { term: 'OncePerRequestFilter', meaning: 'Spring base class guaranteeing one execution per request across dispatches.' },
  ],
  importantNotes: [
    'Mapping order = chain order on the way in; reverse order on the way out.',
    'All matching filters run (unlike servlets, where only the best match runs).',
    'Not calling chain.doFilter stops the request: write the response yourself.',
    'Set headers before chain.doFilter; after the servlet runs, the response may be committed.',
    '@WebFilter order is unspecified; use web.xml order or @Order/FilterRegistrationBean.',
    'One instance per filter declaration, shared across threads: no per-request fields.',
  ],
  quickRevision: [
    'init (once) → doFilter (per request) → destroy (once).',
    'before → chain.doFilter → after.',
    'Uses: logging, auth (401), CORS, timing, compression, encoding, request IDs.',
    'Default dispatcher type: REQUEST only.',
    'Spring Security = DelegatingFilterProxy → FilterChainProxy → SecurityFilterChain.',
  ],
}
