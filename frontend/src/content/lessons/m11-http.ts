import type { Lesson } from '../types'

export const http: Lesson = {
  slug: 'm11-http',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x), Tomcat 10.1/11',
  readMinutes: 23,
  kidExplanation:
    'When you send a letter by post, you write it in a fixed way: the address on top, then "Dear ...", then your message. The post office understands that format, so the letter reaches the right person, and the reply comes back in the same format with a short note on top like "Delivered" or "Address not found". HTTP is that letter format for computers. The browser writes a request letter, the server writes a reply letter, and the short note on top of the reply is the status code: 200 means "here you go", 404 means "I could not find that".',
  simplerExplanation:
    'Think of ordering at a fast-food counter. You say "One burger, no onions" (request). The cashier answers "OK, here it is" or "Sorry, sold out" (status) and hands you a tray (body), maybe with a receipt stapled on (headers). Another example: asking a librarian. "Do you have Harry Potter?" "Yes, shelf 4" is a 200. "That moved to the new building" is a redirect (302). "Never heard of it" is a 404. "Our computer crashed" is a 500.',
  definition:
    'HTTP (HyperText Transfer Protocol) is the text-based, request/response application protocol of the web. A client sends a request made of a request line (method, path, version), headers, a blank line and an optional body. The server replies with a status line (version, status code, reason), headers, a blank line and an optional body. HTTP is stateless: each request stands alone. HTTPS is HTTP sent over an encrypted TLS connection. In a servlet, the container parses the request into HttpServletRequest, and you build the reply through HttpServletResponse (setStatus, setHeader, getWriter).',
  why: [
    'Every Java web technology (servlets, Spring MVC, REST APIs, microservice calls) is HTTP underneath. Debugging a production issue often means reading raw status codes and headers.',
    'Choosing the right status code (201 vs 200, 400 vs 500, 401 vs 403) makes APIs predictable for front-end and partner teams.',
    'Headers control caching, content type, authentication, cookies and redirects; misusing them causes real bugs such as stale pages or broken logins.',
    'Interviewers routinely ask for status code meanings, request/response structure and the difference between HTTP/1.1, HTTP/2 and HTTPS.',
  ],
  realWorld: {
    title: 'Logging in to a shopping site',
    text: 'You submit the login form: the browser sends POST /login with your form data in the body. The server checks the credentials and replies 302 Found with Location: /home and a Set-Cookie header holding a session id. The browser stores the cookie and immediately sends GET /home with Cookie: JSESSIONID=..., and the server answers 200 with your personalised page. Your profile picture is requested with GET as well; if it has not changed, the server may answer 304 Not Modified so the browser reuses its cached copy. Every step is plain HTTP.',
  },
  internal: [
    'The client opens (or reuses) a TCP connection, plus TLS for HTTPS, and writes the request text: "GET /ok HTTP/1.1", then headers like "Host: api.example.com" and "Accept: application/json", then an empty line. A POST or PUT also sends a body whose size is given by Content-Length (or sent in chunks).',
    'Tomcat\'s connector parses the request line and headers into an HttpServletRequest. getMethod(), getRequestURI(), getHeader("Accept") and getParameter() read those parts.',
    'The servlet decides the outcome: resp.setStatus(201), resp.setHeader("Location", ...), resp.setContentType("application/json;charset=UTF-8"), then writes the body. Status and headers must be set before the body is committed (sent), because they travel first on the wire.',
    'If nothing matches the URL, the container itself answers 404. If the servlet throws an exception, the container answers 500 and shows its error page (or your <error-page> / Spring\'s error handling).',
    'resp.sendRedirect("/new-page") sets status 302 and a Location header. The browser then makes a new GET to that location. A client can also choose not to follow redirects (as in the example).',
    'Tomcat adds framing headers itself: Content-Length when it knows the size, or Transfer-Encoding: chunked when it does not, plus Date. HTTP/1.1 keeps connections alive by default so later requests skip the TCP/TLS setup.',
    'HTTP/2 sends the same methods, status codes and headers, but as binary frames, with header compression and many requests multiplexed over one connection. HTTP/3 carries HTTP over QUIC (on UDP), avoiding TCP head-of-line blocking. Your servlet code is the same for all three.',
  ],
  syntax: {
    code: `REQUEST                                     RESPONSE
POST /users HTTP/1.1          <- request line   HTTP/1.1 201 Created          <- status line
Host: api.example.com         <- headers        Location: /users/42           <- headers
Content-Type: application/json                  Content-Type: application/json
Content-Length: 15                              Content-Length: 9
Accept: application/json
                              <- blank line                                   <- blank line
{"name":"Asha"}               <- body           {"id":42}                     <- body

// Servlet code that produces such a response
resp.setStatus(HttpServletResponse.SC_CREATED);     // 201
resp.setHeader("Location", "/users/42");
resp.setContentType("application/json;charset=UTF-8");
resp.getWriter().print("{\\"id\\":42}");

resp.sendRedirect("/login");                         // 302 + Location
resp.sendError(HttpServletResponse.SC_NOT_FOUND);    // 404 with container error page
resp.setHeader("Cache-Control", "no-store");         // do not cache

// Classic WAR: map the servlet and a custom error page in WEB-INF/web.xml
// <servlet-mapping><servlet-name>status</servlet-name><url-pattern>/ok</url-pattern></servlet-mapping>
// <error-page><error-code>404</error-code><location>/WEB-INF/errors/404.html</location></error-page>
// or annotate the class: @WebServlet({"/ok", "/users", "/old-page", "/boom"})

// Spring MVC equivalent
// return ResponseEntity.created(URI.create("/users/42")).body(saved);   // 201 + Location`,
    note: 'The example registers its servlet programmatically with embedded Tomcat so that it runs as a single file; in a WAR the same servlet would be mapped with @WebServlet or web.xml.',
  },
  example: {
    title: 'Real HTTP responses from Tomcat: 200, 201 + Location, 302, 404 and 500',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;

public class HttpStatusDemo {
    public static class StatusServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            switch (req.getServletPath()) {
                case "/ok" -> {
                    resp.setContentType("application/json;charset=UTF-8");
                    resp.setHeader("Cache-Control", "no-store");
                    resp.getWriter().print("{\\"status\\":\\"UP\\"}");
                }
                case "/old-page" -> resp.sendRedirect("/new-page");          // 302
                case "/boom" -> throw new IllegalStateException("bug!");    // 500
            }
        }

        @Override
        protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.setStatus(HttpServletResponse.SC_CREATED);                // 201
            resp.setHeader("Location", "/users/42");
            resp.setContentType("application/json;charset=UTF-8");
            resp.getWriter().print("{\\"id\\":42}");
        }
    }

    static void show(HttpClient c, HttpRequest req) throws Exception {
        HttpResponse<String> r = c.send(req, HttpResponse.BodyHandlers.ofString());
        System.out.println(req.method() + " " + req.uri().getPath() + " -> " + r.statusCode());
        for (String h : new String[] { "Content-Type", "Location", "Cache-Control" })
            r.headers().firstValue(h).ifPresent(v -> System.out.println("   " + h + ": " + v));
        if (r.statusCode() < 300) System.out.println("   body: " + r.body());
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        Tomcat.addServlet(ctx, "status", new StatusServlet());
        for (String p : new String[] { "/ok", "/users", "/old-page", "/boom" })
            ctx.addServletMappingDecoded(p, "status");
        tomcat.start();
        String base = "http://localhost:" + tomcat.getConnector().getLocalPort();

        HttpClient c = HttpClient.newBuilder()
            .followRedirects(HttpClient.Redirect.NEVER)    // show the 302 itself
            .build();
        show(c, HttpRequest.newBuilder(URI.create(base + "/ok")).build());
        show(c, HttpRequest.newBuilder(URI.create(base + "/users"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\\"name\\":\\"Asha\\"}")).build());
        show(c, HttpRequest.newBuilder(URI.create(base + "/old-page")).build());
        show(c, HttpRequest.newBuilder(URI.create(base + "/nothing-here")).build());
        show(c, HttpRequest.newBuilder(URI.create(base + "/boom")).build());
        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `GET /ok -> 200
   Content-Type: application/json;charset=UTF-8
   Cache-Control: no-store
   body: {"status":"UP"}
POST /users -> 201
   Content-Type: application/json;charset=UTF-8
   Location: /users/42
   body: {"id":42}
GET /old-page -> 302
   Location: /new-page
GET /nothing-here -> 404
   Content-Type: text/html;charset=utf-8
GET /boom -> 500
   Content-Type: text/html;charset=utf-8`,
    lineByLine: [
      { lines: '9', text: 'One servlet serves several paths; it looks at the matched servlet path to decide what to do.' },
      { lines: '12', text: 'getServletPath() returns the mapping that matched, such as "/ok". A switch with arrow cases (Java 14+) picks the behaviour.' },
      { lines: '13-17', text: '/ok: status stays at the default 200. We set Content-Type so the client knows the body is JSON in UTF-8, and Cache-Control: no-store so nobody caches it.' },
      { lines: '18', text: 'sendRedirect sets status 302 Found and a Location header. Tomcat sends a relative Location (/new-page) by default.' },
      { lines: '19', text: 'An uncaught exception: Tomcat catches it, logs it to stderr and replies 500 Internal Server Error with an HTML error page.' },
      { lines: '23-29', text: 'POST creates a resource: status 201 Created and a Location header pointing at the new resource, plus a JSON body. Status and headers are set before writing the body.' },
      { lines: '32-38', text: 'show() sends a request, prints the method, path and status, then only the headers we care about. The Date header and port are never printed, so the output is the same on every run. Bodies are printed only for 2xx responses (error pages are long HTML).' },
      { lines: '45-48', text: 'Register one servlet and map it to four paths. /nothing-here is deliberately not mapped.' },
      { lines: '52-54', text: 'followRedirects(NEVER) makes the client report the 302 itself instead of silently fetching /new-page. Browsers follow redirects automatically.' },
      { lines: '55-58', text: 'A GET and a POST with a JSON body and a Content-Type request header.' },
      { lines: '59-61', text: 'A redirect, an unmapped URL (the container answers 404 without calling any of our code) and a failing request (500).' },
      { lines: '62-63', text: 'Stop Tomcat. Its log, including the IllegalStateException stack trace, goes to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat starts on a free port with StatusServlet mapped to /ok, /users, /old-page and /boom.',
    'GET /ok: doGet sets Content-Type and Cache-Control and writes JSON. No explicit status, so 200 OK is sent.',
    'POST /users: the container calls doPost (the method decides which doXxx runs). It sets 201 and Location: /users/42 and writes {"id":42}.',
    'GET /old-page: sendRedirect produces 302 with Location: /new-page. Because the client was built with Redirect.NEVER, it stops there and we see the 302.',
    'GET /nothing-here: no mapping matches, so Tomcat answers 404 with its own HTML error page (Content-Type text/html;charset=utf-8).',
    'GET /boom: the servlet throws IllegalStateException; Tomcat logs it and returns 500 with an HTML error page.',
    'Tomcat stops and the program ends.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'HTTP message anatomy and status code classes',
    ascii: `  CLIENT                                                SERVER (Tomcat)
    │  ┌────────────────────────────────────────────┐
    │  │ GET /ok HTTP/1.1                ← request line (method, target, version)
    ├─▶│ Host: api.example.com           ← headers
    │  │ Accept: application/json
    │  │                                 ← blank line
    │  │ (no body for GET)               ← body
    │  └────────────────────────────────────────────┘
    │  ┌────────────────────────────────────────────┐
    │◀─│ HTTP/1.1 200                    ← status line
    │  │ Content-Type: application/json;charset=UTF-8
    │  │ Cache-Control: no-store         ← headers
    │  │ Content-Length: 15
    │  │                                 ← blank line
    │  │ {"status":"UP"}                 ← body
    │  └────────────────────────────────────────────┘

  1xx informational   2xx success        3xx redirection
  4xx client error    5xx server error
  200 OK  201 Created  204 No Content  301/302 redirect  304 Not Modified
  400 Bad Request  401 Unauthorized  403 Forbidden  404  405  409 Conflict
  500 Internal Server Error  503 Service Unavailable`,
  },
  mistakes: [
    { mistake: 'Returning 200 with {"error":"not found"} in the body.', fix: 'Use the status code that matches: 404 for a missing resource, 400 for invalid input. Clients, proxies and monitoring tools look at the status first.' },
    { mistake: 'Setting headers or the status after writing a large body.', fix: 'Once the response is committed (buffer flushed), status and headers have already been sent and changes are ignored, while sendRedirect throws IllegalStateException. Set status and headers first.' },
    { mistake: 'Mixing up 401 and 403.', fix: '401 Unauthorized means "not authenticated: log in or send credentials". 403 Forbidden means "authenticated, but not allowed".' },
    { mistake: 'Forgetting the charset in Content-Type and seeing ? instead of Indian-language or accented characters.', fix: 'Use setContentType("text/html;charset=UTF-8") or setCharacterEncoding("UTF-8") before calling getWriter(). Spring Boot defaults to UTF-8.' },
    { mistake: 'Thinking HTTPS changes how you write servlets.', fix: 'HTTPS is HTTP inside TLS. The container or a proxy handles encryption; your code sees the same request. req.isSecure() tells you if the original connection used TLS.' },
    { mistake: 'Returning 500 for every failure, including bad user input.', fix: '5xx means the server is at fault. Validation errors are 4xx (400, or 422 in some APIs); duplicate data is often 409 Conflict.' },
  ],
  realTimeUsage: [
    'Spring MVC sets status codes through ResponseEntity (ResponseEntity.created(uri).body(dto) gives 201 + Location), @ResponseStatus, and @RestControllerAdvice exception handlers that map exceptions to 404, 400 or 409.',
    'Spring Boot returns validation failures (@Valid) as 400 Bad Request and, since Spring Framework 6, can use ProblemDetail JSON bodies (RFC 7807, now RFC 9457) for errors.',
    'Spring Security answers 401 when no valid credentials or token are present and 403 when the user lacks the required role. Bearer tokens travel in the Authorization header.',
    'Load balancers and Kubernetes probes call health endpoints such as /actuator/health and treat 200 as healthy and 503 as unhealthy.',
    'Spring Boot can enable HTTP/2 with server.http2.enabled=true; behind Nginx or a cloud load balancer, TLS is often terminated at the proxy, which forwards plain HTTP to Tomcat.',
  ],
  interview: [
    {
      q: 'Describe the structure of an HTTP request and response.',
      a: 'A request has a request line (method, request target, version, e.g. "GET /orders?page=2 HTTP/1.1"), header lines (Host, Accept, Content-Type, Authorization, Cookie...), an empty line, and an optional body (JSON, form data). A response has a status line ("HTTP/1.1 200 OK"), headers (Content-Type, Content-Length, Set-Cookie, Location, Cache-Control...), an empty line and an optional body. In HTTP/2 and HTTP/3 the same information is sent as binary frames, but the model of method, headers, status and body is identical.',
      followUps: ['Which header is mandatory in HTTP/1.1? (Host)', 'How does the server know where the body ends? (Content-Length or chunked transfer encoding)'],
    },
    {
      q: 'What is the difference between 301, 302 and 304?',
      a: '301 Moved Permanently says the resource has a new URL forever; browsers and search engines may cache and update links. 302 Found is a temporary redirect: the client fetches the Location URL this time but keeps using the old URL later; sendRedirect() uses 302. 304 Not Modified is not a redirect to another URL: it answers a conditional GET (If-None-Match with an ETag, or If-Modified-Since) and tells the client to reuse its cached copy, with no body. 307 and 308 are the temporary and permanent redirects that must keep the original method and body.',
      followUps: ['Which redirect would you use after a POST? (303 or 302, the PRG pattern)', 'What is an ETag?'],
    },
    {
      q: 'Explain 401 vs 403, and 400 vs 500.',
      a: '401 Unauthorized means the request lacks valid authentication; the client should log in or send a token (the response usually has WWW-Authenticate). 403 Forbidden means the server knows who you are but you may not access this resource. 400 Bad Request means the client sent something invalid (malformed JSON, missing field), so retrying the same request will fail again. 500 Internal Server Error means the server failed (an unhandled exception), which is the server team\'s problem.',
      followUps: ['What would you return for a duplicate email on signup? (409 Conflict)', 'When is 503 used? (overload, maintenance, failing health check)'],
    },
    {
      q: 'Compare HTTP/1.1, HTTP/2 and HTTP/3. What is HTTPS?',
      a: 'HTTP/1.1 is text based; it keeps connections alive and reuses them, but one connection handles one request at a time, so browsers open several connections. HTTP/2 is binary, compresses headers (HPACK) and multiplexes many concurrent streams over a single TCP connection. HTTP/3 runs over QUIC on UDP, so a lost packet only delays its own stream, and it has TLS 1.3 built in. HTTPS is HTTP over TLS: TLS provides encryption, integrity and server authentication via certificates, on port 443 by default. Servlet code does not change between versions.',
      followUps: ['What is head-of-line blocking?', 'Where is TLS usually terminated in a Spring Boot deployment?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'What does status code 404 mean?',
      options: ['Server crashed', 'Request succeeded', 'The requested resource was not found', 'You must log in'], answer: 2,
      explanation: '404 Not Found: the server has nothing at that URL. In the example, the unmapped /nothing-here returns 404.',
      whyWrong: ['That is 500.', 'That is 200.', '', 'That is 401.'],
    },
    {
      difficulty: 'BASIC', question: 'Which header tells the receiver the format of the body (for example JSON or HTML)?',
      options: ['Content-Type', 'Accept', 'Host', 'Location'], answer: 0,
      explanation: 'Content-Type describes the body being sent (application/json, text/html;charset=UTF-8).',
      whyWrong: ['', 'Accept says which formats the client WANTS in the response.', 'Host names the target server.', 'Location points to another URL (redirects, 201).'],
    },
    {
      difficulty: 'BASIC', question: 'What is HTTPS?',
      options: ['A newer version number of HTTP', 'HTTP that only works on mobile', 'A Java library', 'HTTP sent over an encrypted TLS connection, port 443 by default'], answer: 3,
      explanation: 'HTTPS = HTTP + TLS. The messages are the same; TLS encrypts them and authenticates the server.',
      whyWrong: ['Versions are HTTP/1.1, HTTP/2, HTTP/3.', 'HTTPS works everywhere.', 'It is a protocol, not a library.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A client that does NOT follow redirects calls this servlet. Which status and Location header does it see on Tomcat 11 with default settings?',
      code: `protected void doGet(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
    resp.sendRedirect("/new-page");
}`,
      options: ['200 and no Location', '302 and Location: /new-page', '301 and Location: /new-page', '404 and Location: /new-page'], answer: 1,
      explanation: 'sendRedirect() sends 302 Found. Tomcat uses relative redirects by default, so the Location is exactly /new-page. (Verified by the example.)',
      whyWrong: ['sendRedirect never sends 200.', '', 'sendRedirect uses the temporary 302, not the permanent 301.', 'Redirects are 3xx, not 404.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A REST API successfully creates a new order. Which response is most appropriate?',
      options: ['200 OK with no body', '204 No Content', '201 Created with a Location header pointing to the new order', '302 Found'], answer: 2,
      explanation: '201 Created plus Location: /orders/{id} tells the client a resource was created and where it is.',
      whyWrong: ['200 works but gives less information than 201.', '204 is for success with no body, typically for DELETE or PUT.', '', '302 is a redirect, not a creation result.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What does the client receive from this servlet?',
      code: `protected void doGet(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
    resp.setStatus(204);
    resp.getWriter().print("hi");
}`,
      options: ['Status 204 and an empty body', 'Status 200 and body "hi"', 'Status 204 and body "hi"', 'Status 500, because writing is not allowed'], answer: 0,
      explanation: '204 No Content means the response has no body, so Tomcat does not send the written text. (Verified on Tomcat 11: status 204, empty body, no Content-Length.)',
      whyWrong: ['', 'setStatus(204) changes the status from the default 200.', 'A 204 response never carries a body on the wire.', 'No exception is thrown; the text is just discarded.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A logged-in user with role USER calls an endpoint that requires role ADMIN. What should Spring Security return?',
      options: ['400 Bad Request', '401 Unauthorized', '404 Not Found', '403 Forbidden'], answer: 3,
      explanation: 'The user is authenticated (we know who they are) but not authorised: 403. 401 is for missing or invalid credentials.',
      whyWrong: ['The request itself is valid.', 'The user is already authenticated.', 'Some APIs hide resources with 404, but the standard answer for "not allowed" is 403.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'What is the main improvement of HTTP/2 over HTTP/1.1?',
      options: ['It adds new methods like FETCH', 'Many requests and responses are multiplexed over one connection as binary frames, with header compression', 'It removes headers completely', 'It runs over UDP'], answer: 1,
      explanation: 'HTTP/2 keeps the same semantics but uses binary framing, HPACK header compression and multiplexed streams on one TCP connection.',
      whyWrong: ['HTTP/2 adds no new methods.', '', 'Headers remain; they are compressed.', 'That is HTTP/3 (QUIC over UDP).'],
    },
    {
      difficulty: 'INTERVIEW', question: 'A browser sends GET /logo.png with If-None-Match: "abc123" and the image is unchanged. What is the ideal response?',
      options: ['304 Not Modified with no body', '200 with the full image again', '302 redirect to the cached copy', '204 No Content'], answer: 0,
      explanation: 'The ETag still matches, so the server sends 304 and the browser reuses its cached copy. This saves bandwidth.',
      whyWrong: ['', 'That works but wastes bandwidth.', 'The cache is in the browser; there is no URL to redirect to.', '204 does not tell the browser to use its cache.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is HTTP called stateless, and what keeps a user logged in?',
      options: ['Servers forget everything after restart, so users log in again', 'HTTP keeps a permanent connection per user', 'Each request is independent; the client sends a session cookie or a token with every request', 'Browsers store the server\'s memory'], answer: 2,
      explanation: 'The protocol does not link requests together. Applications add state with cookies (JSESSIONID via Set-Cookie / Cookie headers) or tokens in the Authorization header.',
      whyWrong: ['Statelessness is about requests, not restarts.', 'Connections can be reused, but that does not identify a user.', '', 'The browser only stores cookies or tokens.'],
    },
  ],
  keyDefinitions: [
    { term: 'HTTP', meaning: 'HyperText Transfer Protocol: stateless request/response protocol of the web.' },
    { term: 'Request line', meaning: 'Method, target and version, e.g. GET /ok HTTP/1.1.' },
    { term: 'Status line', meaning: 'Version, status code and reason, e.g. HTTP/1.1 201 Created.' },
    { term: 'Header', meaning: 'Name: value metadata line (Content-Type, Location, Cache-Control, Set-Cookie...).' },
    { term: 'Status code', meaning: 'Three-digit result: 1xx info, 2xx success, 3xx redirect, 4xx client error, 5xx server error.' },
    { term: 'Keep-alive', meaning: 'Reusing one TCP connection for several HTTP/1.1 requests (default in HTTP/1.1).' },
    { term: 'Multiplexing', meaning: 'HTTP/2 and HTTP/3 send many concurrent requests over one connection.' },
    { term: 'HTTPS', meaning: 'HTTP over TLS: encrypted, integrity-checked, server authenticated by certificate.' },
  ],
  importantNotes: [
    'Set status and headers BEFORE writing the body; once committed, they cannot change.',
    'sendRedirect() → 302 + Location. Use 301 for permanent moves, 307/308 to keep the method.',
    '201 Created should come with a Location header.',
    '204 and 304 responses never have a body.',
    'Request headers: Accept, Authorization, Cookie. Response headers: Location, Set-Cookie, Cache-Control. Both: Content-Type, Content-Length.',
  ],
  quickRevision: [
    'Request = request line + headers + blank line + body.',
    'Response = status line + headers + blank line + body.',
    '200 OK, 201 Created, 204 No Content, 301/302 redirect, 304 Not Modified.',
    '400 bad input, 401 not logged in, 403 not allowed, 404 not found, 405 wrong method, 409 conflict.',
    '500 server bug, 503 unavailable.',
    'HTTP/1.1 keep-alive, HTTP/2 multiplexing, HTTP/3 over QUIC; HTTPS = HTTP + TLS.',
  ],
}
