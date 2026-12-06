import type { Lesson } from '../types'

export const requestAndResponse: Lesson = {
  slug: 'm11-request-and-response',
  javaVersion: 'Jakarta Servlet 6.x (Tomcat 10.1 / 11)',
  readMinutes: 24,
  kidExplanation:
    'Imagine sending a letter to a toy shop. The envelope has the shop\'s address, your name on the back, and a note inside saying "Please send one red car". The shop reads all of that and sends a reply envelope back: a sticker on the front saying "OK, here it is" or "Sorry, sold out", plus the toy inside. In a web app the letter you send is the request, and the reply envelope is the response. A servlet gets two objects: one that lets it READ your letter (HttpServletRequest) and one that lets it WRITE the reply (HttpServletResponse).',
  simplerExplanation:
    'At a restaurant, the order slip the waiter brings to the kitchen is the request: table number (the URL), extra notes like "no onions" (parameters and headers), and sometimes a long written list (the body). The plate that goes back is the response: a status ("here is your food", or "sorry, not available"), labels on the plate (headers), and the food itself (the body). Another example: a library desk. You hand over a request slip (book title, your card number); the librarian either hands you the book (200), tells you to go to another counter (redirect), quietly fetches it from the back room herself (forward), or says "not allowed" (403).',
  definition:
    'HttpServletRequest and HttpServletResponse are interfaces from jakarta.servlet.http. For every HTTP request the container (for example Tomcat) creates one request object holding everything the client sent (method, URL parts, query and form parameters, headers, cookies, body) and one response object that the servlet uses to build the reply (status code, headers, content type and character encoding, body). Both are passed to service() and from there to doGet/doPost/etc. They are valid only for the duration of that request.',
  why: [
    'Every web feature (a search box, a login form, a REST API) comes down to reading a request and writing a response. Spring\'s @RequestParam, @PathVariable, @RequestBody and ResponseEntity are convenience layers over exactly these two objects.',
    'Character encoding bugs ("?" or "Ã©" instead of ₹ or é) come from not setting the response encoding, and the servlet default is ISO-8859-1, not UTF-8.',
    'Redirect vs forward is a classic interview question, and choosing wrong causes bugs like duplicate form submissions on refresh.',
    'Knowing when a response is "committed" explains the common IllegalStateException: "Cannot call sendRedirect() after the response has been committed".',
    'Debugging production issues (wrong Content-Type, missing CORS header, wrong redirect URL behind a proxy) needs a clear picture of what the servlet actually sends.',
  ],
  realWorld: {
    title: 'A courier counter',
    text: 'You hand a parcel to a courier counter. The clerk reads the label: the delivery address (URL path), special instructions ticked on the form such as "fragile" (query parameters), the courier company code printed on the side (headers), and the parcel contents (the body). The clerk then gives you a receipt: a status ("accepted" = 201 Created, "wrong counter, go to counter 5" = 302 redirect, "not allowed" = 403), a tracking number on the receipt (a Location header), and the printed receipt text (the response body). Once the receipt has been printed and handed over, the clerk cannot change the status on it any more. That is a committed response.',
  },
  internal: [
    'Tomcat\'s connector parses the raw HTTP bytes into an internal request, then wraps it in a RequestFacade, which is what your servlet sees as HttpServletRequest. Request and response objects are recycled after the request, so never keep a reference to them after service() returns or pass them to another thread without async support.',
    'URL anatomy: requestURI = contextPath + servletPath + pathInfo (query string not included). For /shop/orders/2024/march?status=OPEN with the app at /shop and the servlet at /orders/*: contextPath "/shop", servletPath "/orders", pathInfo "/2024/march", queryString "status=OPEN".',
    'Parameters: getParameter returns the first value (or null), getParameterValues returns all values for repeated names (?tag=a&tag=b), getParameterMap returns a read-only Map<String, String[]>. They combine the query string and, for POST with Content-Type application/x-www-form-urlencoded, the form body. A JSON body is NOT parsed into parameters: read it with getReader() (text) or getInputStream() (bytes).',
    'Headers are case-insensitive: getHeader("x-client") finds "X-Client". getHeaders returns all values, getIntHeader/getDateHeader convert.',
    'Request attributes (setAttribute/getAttribute) are server-side values that live only for this request. They are how a servlet passes data to a forwarded servlet or JSP, and how filters pass data to servlets. They are never sent to the browser.',
    'The response body is first written into a buffer (8 KB by default in Tomcat, see getBufferSize/setBufferSize). The response becomes committed when the buffer fills or is flushed (flushBuffer(), or flush()/close() on the writer). Committing sends the status line and headers. After that, setStatus and setHeader are silently ignored, and sendRedirect, sendError and resetBuffer throw IllegalStateException.',
    'Encoding: if you never set one, the servlet default response encoding is ISO-8859-1, and setContentType("text/plain") becomes "text/plain;charset=ISO-8859-1". Characters outside Latin-1 (like ₹) are written as "?". Call setCharacterEncoding("UTF-8") or put the charset in setContentType. Servlet 6 also lets you set a default per web app (<request-character-encoding>/<response-character-encoding> in web.xml); Spring Boot sets UTF-8 for you via server.servlet.encoding.',
    'getWriter() (characters) and getOutputStream() (bytes) are alternatives. Calling one after the other on the same response throws IllegalStateException. Use the writer for text/JSON/HTML, the stream for images, PDFs and downloads.',
    'sendRedirect(url) sets status 302 and a Location header; the browser then makes a NEW request, so the address bar changes and request attributes are lost. RequestDispatcher.forward(req, resp) happens entirely inside the server: same request and response objects, same attributes, and the browser\'s URL does not change. Inside the forwarded servlet, getRequestURI() shows the target path; the original one is in the attribute jakarta.servlet.forward.request_uri.',
  ],
  syntax: {
    code: `// ---- How you'd write it in a WAR deployed to Tomcat ----
@WebServlet("/orders/*")
public class OrderServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException, ServletException {
        // READ the request
        String method   = req.getMethod();                    // "GET"
        String status   = req.getParameter("status");         // first value or null
        String[] tags   = req.getParameterValues("tag");      // all values or null
        Map<String, String[]> all = req.getParameterMap();    // read-only
        String agent    = req.getHeader("User-Agent");        // case-insensitive
        String id       = req.getPathInfo();                  // "/42" for /orders/42
        req.setAttribute("user", "asha");                     // server-side only

        // WRITE the response (status and headers BEFORE the body)
        resp.setStatus(HttpServletResponse.SC_OK);            // 200 is the default
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");                   // default is ISO-8859-1!
        resp.setHeader("Cache-Control", "no-store");
        resp.getWriter().print("{\\"status\\":\\"" + status + "\\"}");
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        String json = req.getReader().lines().collect(Collectors.joining()); // raw body
        resp.setStatus(HttpServletResponse.SC_CREATED);                         // 201
        resp.setHeader("Location", req.getRequestURI() + "/501");
    }
}

// Elsewhere:
resp.sendRedirect(req.getContextPath() + "/login");          // 302, browser URL changes
req.getRequestDispatcher("/WEB-INF/view").forward(req, resp); // server-side, URL unchanged
resp.sendError(HttpServletResponse.SC_NOT_FOUND, "No such order"); // container error page

// ---- The same things in Spring MVC (DispatcherServlet does the servlet work) ----
@GetMapping("/orders/{year}")
List<Order> list(@PathVariable int year,                       // from getRequestURI()
                 @RequestParam String status,                  // req.getParameter("status")
                 @RequestHeader("X-Client") String client) { ... }

@PostMapping("/orders")
ResponseEntity<Order> create(@RequestBody OrderDto dto) {      // getReader() + Jackson
    Order saved = service.save(dto);
    return ResponseEntity.created(URI.create("/orders/" + saved.id())).body(saved); // 201 + Location
}`,
    note: 'Set the status, headers and encoding before writing the body. The runnable example below registers its servlets programmatically only so it runs as a single file; in a WAR you would use @WebServlet or web.xml.',
  },
  example: {
    title: 'Reading requests and writing responses on a real embedded Tomcat',
    code: `import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.*;
import java.net.URI;
import java.net.http.*;
import java.util.Arrays;
import java.util.stream.Collectors;

public class RequestResponseDemo {
    public static class OrderServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.setContentType("text/plain");
            resp.setCharacterEncoding("UTF-8");
            PrintWriter out = resp.getWriter();
            out.println("method=" + req.getMethod());
            out.println("uri=" + req.getRequestURI());
            out.println("contextPath=" + req.getContextPath());
            out.println("servletPath=" + req.getServletPath());
            out.println("pathInfo=" + req.getPathInfo());
            out.println("query=" + req.getQueryString());
            out.println("status=" + req.getParameter("status"));
            out.println("tags=" + Arrays.toString(req.getParameterValues("tag")));
            out.println("missing=" + req.getParameter("page"));
            out.println("X-Client=" + req.getHeader("x-client"));
        }

        @Override
        protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            String json = req.getReader().lines().collect(Collectors.joining());
            resp.setStatus(HttpServletResponse.SC_CREATED);
            resp.setHeader("Location", req.getRequestURI() + "/501");
            resp.setContentType("application/json;charset=UTF-8");
            resp.getWriter().print("{\\"id\\":501,\\"received\\":" + json + "}");
        }
    }

    public static class PriceServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.setContentType("text/plain");
            if ("utf8".equals(req.getParameter("fix"))) resp.setCharacterEncoding("UTF-8");
            resp.getWriter().print("Price: ₹499");
        }
    }

    public static class RoutingServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp)
                throws IOException, ServletException {
            switch (req.getServletPath()) {
                case "/old-orders" -> resp.sendRedirect(req.getContextPath() + "/orders");
                case "/summary" -> {
                    req.setAttribute("total", 3);
                    req.getRequestDispatcher("/WEB-INF/summary-view").forward(req, resp);
                }
                case "/secret" -> resp.sendError(HttpServletResponse.SC_FORBIDDEN, "No access");
                default -> {
                    PrintWriter out = resp.getWriter();
                    out.println("body sent early");
                    resp.flushBuffer();
                    try {
                        resp.sendRedirect("/elsewhere");
                    } catch (IllegalStateException e) {
                        out.print("sendRedirect failed: IllegalStateException");
                    }
                }
            }
        }
    }

    public static class SummaryView extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.getWriter().print("view got total=" + req.getAttribute("total")
                    + ", original URI " + req.getAttribute(RequestDispatcher.FORWARD_REQUEST_URI));
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("/shop", null);
        Tomcat.addServlet(ctx, "orders", new OrderServlet());
        ctx.addServletMapping("/orders/*", "orders");
        Tomcat.addServlet(ctx, "price", new PriceServlet());
        ctx.addServletMapping("/price", "price");
        Tomcat.addServlet(ctx, "routing", new RoutingServlet());
        for (String p : new String[] {"/old-orders", "/summary", "/secret", "/late"})
            ctx.addServletMapping(p, "routing");
        Tomcat.addServlet(ctx, "summaryView", new SummaryView());
        ctx.addServletMapping("/WEB-INF/summary-view", "summaryView");
        tomcat.start();
        String base = "http://localhost:" + tomcat.getConnector().getLocalPort() + "/shop";
        HttpClient client = HttpClient.newHttpClient();

        System.out.println("--- GET with query string and header ---");
        HttpRequest get = HttpRequest.newBuilder(
                URI.create(base + "/orders/2024/march?status=OPEN&tag=new&tag=gift"))
                .header("X-Client", "mobile-app").build();
        System.out.print(client.send(get, HttpResponse.BodyHandlers.ofString()).body());

        System.out.println("--- POST a JSON body ---");
        HttpRequest post = HttpRequest.newBuilder(URI.create(base + "/orders"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString("{\\"item\\":\\"pen\\",\\"qty\\":2}")).build();
        show(client.send(post, HttpResponse.BodyHandlers.ofString()), "Location");

        System.out.println("--- Character encoding ---");
        show(client.send(req(base + "/price"), HttpResponse.BodyHandlers.ofString()), "Content-Type");
        show(client.send(req(base + "/price?fix=utf8"), HttpResponse.BodyHandlers.ofString()), "Content-Type");

        System.out.println("--- Redirect vs forward vs error ---");
        show(client.send(req(base + "/old-orders"), HttpResponse.BodyHandlers.ofString()), "Location");
        HttpResponse<String> fwd = client.send(req(base + "/summary"), HttpResponse.BodyHandlers.ofString());
        System.out.println(fwd.statusCode() + " URL stays " + fwd.uri().getPath());
        System.out.println(fwd.body());
        HttpResponse<String> err = client.send(req(base + "/secret"), HttpResponse.BodyHandlers.ofString());
        System.out.println(err.statusCode() + " (body is Tomcat's HTML error page)");

        System.out.println("--- Response already committed ---");
        show(client.send(req(base + "/late"), HttpResponse.BodyHandlers.ofString()), null);

        tomcat.stop();
        tomcat.destroy();
    }

    static HttpRequest req(String url) {
        return HttpRequest.newBuilder(URI.create(url)).build();
    }

    static void show(HttpResponse<String> r, String header) {
        String h = header == null ? "" : " " + header + ": " + r.headers().firstValue(header).orElse("-");
        System.out.println(r.statusCode() + h);
        if (!r.body().isEmpty()) System.out.println(r.body());
    }
}`,
    output: `--- GET with query string and header ---
method=GET
uri=/shop/orders/2024/march
contextPath=/shop
servletPath=/orders
pathInfo=/2024/march
query=status=OPEN&tag=new&tag=gift
status=OPEN
tags=[new, gift]
missing=null
X-Client=mobile-app
--- POST a JSON body ---
201 Location: /shop/orders/501
{"id":501,"received":{"item":"pen","qty":2}}
--- Character encoding ---
200 Content-Type: text/plain;charset=ISO-8859-1
Price: ?499
200 Content-Type: text/plain;charset=UTF-8
Price: ₹499
--- Redirect vs forward vs error ---
302 Location: /shop/orders
200 URL stays /shop/summary
view got total=3, original URI /shop/summary
403 (body is Tomcat's HTML error page)
--- Response already committed ---
200
body sent early
sendRedirect failed: IllegalStateException`,
    lineByLine: [
      { lines: '13-17', text: 'OrderServlet handles /orders/*. setContentType plus setCharacterEncoding("UTF-8") are called before getWriter(), because the writer picks its encoding at the moment it is created.' },
      { lines: '19-24', text: 'The URL pieces. The app is deployed at /shop and the servlet at /orders/*, so the request /shop/orders/2024/march splits into contextPath /shop, servletPath /orders and pathInfo /2024/march. getQueryString returns the raw text after "?".' },
      { lines: '25-27', text: 'getParameter returns the first value, getParameterValues returns every value of a repeated name, and a missing parameter gives null (no exception).' },
      { lines: '28', text: 'Header names are case-insensitive: the client sent "X-Client", the servlet asks for "x-client".' },
      { lines: '32-37', text: 'A JSON body is not a parameter. getReader() reads the raw text. The servlet replies 201 Created with a Location header, which is what ResponseEntity.created(uri) produces in Spring.' },
      { lines: '41-47', text: 'The encoding pitfall. setContentType("text/plain") alone means charset ISO-8859-1, which has no ₹ sign, so it becomes "?". With ?fix=utf8 the servlet also calls setCharacterEncoding("UTF-8") and the symbol arrives correctly.' },
      { lines: '55', text: 'sendRedirect sends 302 with a Location header and an empty body. The browser would then make a second request to /shop/orders. Java\'s HttpClient does not follow redirects by default, so main sees the 302 itself.' },
      { lines: '56-59', text: 'Forward: a request attribute is set, then the request is handed to another servlet inside the server. The browser never sees /WEB-INF/summary-view; resources under /WEB-INF cannot be requested directly, but a forward can reach them.' },
      { lines: '60', text: 'sendError(403, msg) lets the container produce its error page (Tomcat\'s default HTML page, or a custom one configured with <error-page>).' },
      { lines: '61-69', text: 'Committing: flushBuffer() sends the status and headers right away. After that, sendRedirect throws IllegalStateException. The body can still be written, so the servlet reports the exception in the body instead of printing from a server thread.' },
      { lines: '75-80', text: 'The forward target reads the request attribute "total" and the original URI from the standard attribute RequestDispatcher.FORWARD_REQUEST_URI ("jakarta.servlet.forward.request_uri").' },
      { lines: '84-98', text: 'Embedded Tomcat on a free port with the web app at context path /shop. Servlets are registered programmatically only to keep the example in one file.' },
      { lines: '102-106', text: 'A GET with a query string (tag repeated twice) and a custom header.' },
      { lines: '108-112', text: 'A POST with a JSON body and Content-Type application/json.' },
      { lines: '118-124', text: 'Redirect, forward and error. fwd.uri() is the URL the client actually ended up on: still /shop/summary, proving the forward happened inside the server. The error page HTML is not printed because it is long; only the status is.' },
      { lines: '129-130', text: 'Stop Tomcat. Tomcat logs to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat starts with one web app at /shop and four servlets: orders (/orders/*), price (/price), routing (four exact paths) and summaryView.',
    'GET /shop/orders/2024/march?status=OPEN&tag=new&tag=gift with header X-Client: Tomcat strips /shop (context), matches /orders/* (servlet path /orders, path info /2024/march) and calls doGet, which echoes every part.',
    'POST /shop/orders with a JSON body: path info is null, doPost reads the body with getReader, sets 201 and Location: /shop/orders/501, and echoes the JSON inside its reply.',
    'GET /price: only setContentType("text/plain") was called, so Tomcat adds charset=ISO-8859-1 and encodes ₹ as "?". GET /price?fix=utf8 sets UTF-8 and the symbol survives.',
    'GET /old-orders: sendRedirect → 302 with Location /shop/orders and no body.',
    'GET /summary: the routing servlet sets attribute total=3 and forwards to /WEB-INF/summary-view. The same request object travels to SummaryView, which prints the attribute and the original URI. The client\'s URL is unchanged.',
    'GET /secret: sendError(403) → Tomcat renders its HTML error page; main prints only 403.',
    'GET /late: the servlet writes a line, flushes (status 200 and headers go out), then sendRedirect throws IllegalStateException; the servlet writes that fact into the body. The client still sees 200, because the status was already sent.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'HTTP message anatomy and the servlet API methods that read/write each part',
    ascii: `REQUEST  (client → Tomcat)                         HttpServletRequest
┌──────────────────────────────────────────────┐
│ POST /shop/orders/2024?tag=a&tag=b HTTP/1.1  │ getMethod()  getRequestURI()  getQueryString()
│      └ctx┘└srv──┘└info┘                      │ getContextPath() getServletPath() getPathInfo()
│ Host: localhost:8080                         │ getParameter("tag") → "a"
│ Content-Type: application/json               │ getParameterValues("tag") → [a, b]
│ X-Client: mobile-app                         │ getHeader("x-client")   (case-insensitive)
│ Cookie: JSESSIONID=...                       │ getCookies() / getSession()
│                                              │
│ {"item":"pen","qty":2}                       │ getReader() / getInputStream()  (body)
└──────────────────────────────────────────────┘

RESPONSE (Tomcat → client)                         HttpServletResponse
┌──────────────────────────────────────────────┐
│ HTTP/1.1 201                                 │ setStatus(201) / sendError(404) / sendRedirect()
│ Location: /shop/orders/501                   │ setHeader("Location", ...)
│ Content-Type: application/json;charset=UTF-8 │ setContentType() + setCharacterEncoding()
│                                              │ ── buffer flushed = COMMITTED ──
│ {"id":501,...}                               │ getWriter()  XOR  getOutputStream()
└──────────────────────────────────────────────┘

REDIRECT (2 round trips, URL changes)       FORWARD (1 round trip, URL unchanged)
browser ──GET /old──▶ servlet A             browser ──GET /summary──▶ servlet A
browser ◀─302 Location: /new──              servlet A ──forward(req,resp)──▶ servlet B
browser ──GET /new──▶ servlet B             browser ◀──────── 200 (body from B) ─────────`,
  },
  mistakes: [
    { mistake: 'Calling getWriter() first and setCharacterEncoding("UTF-8") afterwards.', fix: 'The writer\'s encoding is fixed when it is created, so the later call is ignored. Set content type and encoding first, then get the writer.' },
    { mistake: 'Expecting getParameter("item") to read a field from a JSON body.', fix: 'Only query strings and application/x-www-form-urlencoded (or multipart, via getPart) bodies become parameters. Read JSON with getReader() and parse it (Jackson does this for @RequestBody in Spring).' },
    { mistake: 'Calling sendRedirect and then continuing to run code (for example, writing more output or a second redirect).', fix: 'sendRedirect does not stop your method. Add return; right after it.' },
    { mistake: 'Calling sendRedirect or sendError after the body has been flushed: "IllegalStateException: Cannot call sendRedirect() after the response has been committed".', fix: 'Decide the status and redirects before writing the body. Avoid flushing early, and do not write to the response in a filter before the servlet decides.' },
    { mistake: 'Using both resp.getOutputStream() and resp.getWriter() in the same request.', fix: 'Pick one: the writer for text, the output stream for binary data. Calling the second one throws IllegalStateException.' },
    { mistake: 'Using a redirect to pass data: setting a request attribute, then calling sendRedirect.', fix: 'The redirect creates a brand-new request, so the attribute is gone. Use forward, a query parameter, or the session (Spring\'s RedirectAttributes flash attributes use the session).' },
    { mistake: 'Forwarding after a POST that changed data, then the user presses F5 and the order is placed twice.', fix: 'Use the Post/Redirect/Get pattern: after a successful POST, redirect to a GET page.' },
  ],
  realTimeUsage: [
    'In Spring MVC, DispatcherServlet receives the HttpServletRequest and HttpServletResponse. Argument resolvers then turn request parts into method parameters: @RequestParam → getParameter, @RequestHeader → getHeader, @PathVariable → the request path, @RequestBody → the body stream read by an HttpMessageConverter (Jackson for JSON).',
    'ResponseEntity and @ResponseStatus end up as calls to setStatus/setHeader on the real HttpServletResponse; returning an object from a @RestController is written through the response output stream by Jackson.',
    'You can still inject the raw objects into a controller method (HttpServletRequest request, HttpServletResponse response), which teams do for file downloads (streaming bytes to getOutputStream) or reading the client IP.',
    'Spring Boot auto-configures a CharacterEncodingFilter with UTF-8 (server.servlet.encoding.charset; it forces the request encoding by default, and the response encoding too if server.servlet.encoding.force=true), and Jackson writes JSON as UTF-8. That is why most Boot developers never meet the ISO-8859-1 default until they write a plain servlet.',
    '"return \'redirect:/orders\';" in a Spring MVC controller calls sendRedirect under the hood; returning a view name forwards to the template engine (or, for JSP, a RequestDispatcher.forward to the .jsp).',
    'Behind a load balancer, request.getScheme(), getServerName() and getRemoteAddr() describe the proxy, not the client. Spring Boot\'s server.forward-headers-strategy uses X-Forwarded-* headers to fix redirect URLs and client IPs.',
  ],
  interview: [
    {
      q: 'What is the difference between sendRedirect() and RequestDispatcher.forward()?',
      a: 'sendRedirect sends a 302 response with a Location header; the browser then makes a new request to that URL, so the address bar changes, request attributes are lost, and the target can be on another server. forward() happens inside the server: the same request and response are handed to another servlet or JSP of the same application, attributes are kept, there is only one round trip, and the browser URL does not change. Use redirect after a successful POST (Post/Redirect/Get) and forward to hand data to a view.',
      followUps: ['What happens to request attributes on a redirect?', 'Can you forward after the response is committed?', 'What is the difference between forward and include?'],
    },
    {
      q: 'What does it mean that a response is committed?',
      a: 'The status line and headers have already been sent to the client. It happens when the response buffer fills up or is flushed explicitly. After that you cannot change the status or headers (setStatus/setHeader are ignored) and sendRedirect, sendError, forward and resetBuffer throw IllegalStateException. isCommitted() tells you if it has happened.',
      followUps: ['How can you make a response commit later?', 'Why would a filter that writes output before chain.doFilter break the servlet?'],
    },
    {
      q: 'How do you read a JSON request body in a plain servlet, and how does Spring do it?',
      a: 'In a servlet you read the raw body with request.getReader() (or getInputStream() for bytes) and parse it with a library such as Jackson\'s ObjectMapper. The body can be read only once. Spring\'s @RequestBody does the same: an HttpMessageConverter (MappingJackson2HttpMessageConverter, or the Jackson 3 variant in newer Spring) reads the input stream according to the Content-Type and converts it to your DTO.',
      followUps: ['Why can you not read the body twice, and how does ContentCachingRequestWrapper help?', 'What does getParameter return for a JSON body?'],
    },
    {
      q: 'Why does a servlet sometimes send "?" instead of non-English characters?',
      a: 'If no encoding is set, the servlet response encoding defaults to ISO-8859-1, which cannot represent characters such as ₹ or Tamil/Hindi letters, so they are replaced by "?". Call response.setCharacterEncoding("UTF-8") (or setContentType("text/html;charset=UTF-8")) before getWriter(), or configure a default for the app. On the request side, call request.setCharacterEncoding("UTF-8") before reading parameters from a form body.',
      followUps: ['How does Spring Boot avoid this problem?', 'Why must setCharacterEncoding be called before getWriter()?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which method returns ALL values of a parameter that appears several times, such as ?tag=a&tag=b?',
      options: ['getParameter("tag")', 'getParameterValues("tag")', 'getHeader("tag")', 'getAttribute("tag")'], answer: 1,
      explanation: 'getParameterValues returns a String[] with every value; getParameter returns only the first.',
      whyWrong: ['It returns only "a".', '', 'Headers are a different part of the request.', 'Attributes are server-side values, not client parameters.'],
    },
    {
      difficulty: 'BASIC', question: 'After sendRedirect("/home"), what does the browser receive?',
      options: ['The HTML of /home directly', 'A 404 error', 'A 302 status with a Location header pointing to /home', 'Nothing, the redirect happens on the server'], answer: 2,
      explanation: 'The browser gets 302 + Location and then makes a second request to that URL itself.',
      whyWrong: ['That would be a forward.', 'Nothing is missing.', '', 'Server-side handover is forward, not redirect.'],
    },
    {
      difficulty: 'BASIC', question: 'An app is deployed at /shop, and a servlet is mapped to /orders/*. For the request /shop/orders/42?x=1, what does getPathInfo() return?',
      options: ['/42', '/orders/42', '/shop/orders/42', 'x=1'], answer: 0,
      explanation: 'requestURI = contextPath (/shop) + servletPath (/orders) + pathInfo (/42). The query string is separate.',
      whyWrong: ['', 'That is servletPath + pathInfo.', 'That is the full request URI.', 'That is getQueryString().'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What Content-Type header does this servlet send on Tomcat 11 (no app-wide encoding configured)?',
      code: `protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
    resp.setContentType("text/plain");
    resp.getWriter().print("Price: ₹499");
}`,
      options: ['text/plain;charset=UTF-8', 'text/plain', 'application/octet-stream', 'text/plain;charset=ISO-8859-1'], answer: 3,
      explanation: 'The servlet default response encoding is ISO-8859-1, and Tomcat adds it to the header when getWriter() is used. ₹ is then sent as "?". The lesson\'s example prints exactly this.',
      whyWrong: ['UTF-8 must be set explicitly (Spring Boot does it for you).', 'Tomcat appends the charset when a writer is used.', 'The content type was set to text/plain.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens here?',
      code: `resp.getWriter().println("hello");
resp.flushBuffer();
resp.sendRedirect("/login");`,
      options: ['The browser is redirected to /login', 'sendRedirect throws IllegalStateException because the response is already committed', 'The body is discarded and a 302 is sent', 'It does not compile'], answer: 1,
      explanation: 'flushBuffer() sent the status (200) and headers. A redirect needs to change them, which is no longer possible. Verified with Tomcat 11 in the lesson example.',
      whyWrong: ['The status line has already gone out as 200.', '', 'Once sent, bytes cannot be taken back.', 'It compiles; the failure is at runtime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Servlet A sets req.setAttribute("user", "asha") and then calls resp.sendRedirect("/b"). What does servlet B get from req.getAttribute("user")?',
      options: ['"asha"', 'An empty string', 'null', 'IllegalStateException'], answer: 2,
      explanation: 'A redirect makes the browser send a brand-new request, which has no attributes from the old one. A forward would keep the attribute.',
      whyWrong: ['That would be true for forward.', 'getAttribute never invents an empty string.', '', 'Reading a missing attribute simply returns null.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A servlet calls resp.getOutputStream() to write a PDF, and later a helper method calls resp.getWriter() on the same response. What happens?',
      options: ['Both write to the body, mixed together', 'getWriter() throws IllegalStateException', 'The second call returns null', 'The PDF is converted to text'], answer: 1,
      explanation: 'A response can use either the byte stream or the character writer, never both.',
      whyWrong: ['The container prevents mixing them.', '', 'It throws, it does not return null.', 'No conversion happens.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Servlet A forwards to servlet B with req.getRequestDispatcher("/b").forward(req, resp). Inside B, what is req.getRequestURI() and where is the original URI?',
      options: ['B\'s path "/b" (plus context path); the original is in the attribute jakarta.servlet.forward.request_uri', 'A\'s original path; forward never changes anything', 'null, forwarded requests have no URI', 'The Location header'], answer: 0,
      explanation: 'During a forward, the path methods reflect the target. The container stores the original values in the jakarta.servlet.forward.* request attributes. The browser\'s URL, however, does not change.',
      whyWrong: ['', 'The path elements are updated to the target.', 'The URI is never null.', 'Forward does not set a Location header.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'In Spring MVC, what does a @RestController method returning ResponseEntity.created(URI.create("/orders/5")).body(order) cause at the servlet level?',
      options: ['A forward to /orders/5', 'A 302 redirect to /orders/5', 'setStatus(201), a Location: /orders/5 header, and the order serialized to JSON into the response output stream', 'A sendError(201)'], answer: 2,
      explanation: 'DispatcherServlet\'s return-value handler copies the status and headers to HttpServletResponse and uses an HttpMessageConverter to write the body.',
      whyWrong: ['ResponseEntity never forwards.', 'created() means 201, not 302.', '', 'sendError is for error statuses and the container error page.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why is Post/Redirect/Get recommended after a form submission that creates an order?',
      options: ['Redirects are faster than forwards', 'Forwards cannot carry data', 'Browsers block POST forwards', 'After a redirect, refreshing the page repeats the harmless GET, not the POST, so the order is not created twice'], answer: 3,
      explanation: 'With a forward the browser still shows the POST URL, and F5 resubmits the POST. Redirecting to a GET page makes refresh safe.',
      whyWrong: ['A redirect costs an extra round trip.', 'Forwards keep request attributes.', 'Browsers never see forwards at all.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'HttpServletRequest', meaning: 'Read-side object for one request: method, URL parts, parameters, headers, cookies, body, attributes.' },
    { term: 'HttpServletResponse', meaning: 'Write-side object for one request: status, headers, content type/encoding, body (writer or stream).' },
    { term: 'contextPath / servletPath / pathInfo', meaning: 'The three parts of the request URI: app, servlet mapping, and the rest.' },
    { term: 'Request attribute', meaning: 'Server-side key/value stored on the request; survives forward, not redirect; never sent to the client.' },
    { term: 'Committed response', meaning: 'Status and headers already sent. Further status/header changes are ignored; redirect/error/forward throw IllegalStateException.' },
    { term: 'sendRedirect', meaning: '302 + Location; the client makes a new request; URL changes.' },
    { term: 'forward', meaning: 'Server-side handover of the same request/response; URL unchanged; attributes kept.' },
    { term: 'sendError', meaning: 'Sets an error status and lets the container render its (or your configured) error page.' },
  ],
  importantNotes: [
    'Default response encoding is ISO-8859-1. Set UTF-8 before calling getWriter().',
    'JSON bodies are not parameters: use getReader()/getInputStream(); the body can be read once.',
    'getWriter() XOR getOutputStream() per response.',
    'Set status and headers before writing the body; after commit they can no longer change.',
    'Always return; after sendRedirect/sendError/forward.',
    'Do not keep request/response references after service() returns: Tomcat recycles them.',
  ],
  quickRevision: [
    'URI = contextPath + servletPath + pathInfo; query string is separate.',
    'getParameter (first), getParameterValues (all), getParameterMap (read-only map).',
    'Redirect: 2 round trips, URL changes, attributes lost. Forward: 1 round trip, URL same, attributes kept.',
    '201 + Location for created resources = ResponseEntity.created(uri).',
    'Spring: @RequestParam/@RequestHeader/@PathVariable/@RequestBody/ResponseEntity are built on these two objects.',
  ],
}
