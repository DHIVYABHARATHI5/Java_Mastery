import type { Lesson } from '../types'

export const httpMethods: Lesson = {
  slug: 'm11-http-methods',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x), Tomcat 10.1/11',
  readMinutes: 22,
  kidExplanation:
    'Imagine a class notebook kept by the teacher. You can ask her four kinds of things: "Show me the list" (look only), "Add my name" (write something new), "Change my name to the correct spelling" (replace), and "Remove my name" (delete). The words you use tell her what to do with the same notebook. HTTP methods are those words: GET to look, POST to add, PUT to replace, DELETE to remove. The notebook\'s address (the URL) stays the same; only the action word changes.',
  simplerExplanation:
    'A TV remote has different buttons for the same TV: one shows the guide (just looking, nothing changes), one records a show (adds something), one deletes a recording. Pressing "show guide" ten times changes nothing. Pressing "record" ten times may record ten copies. Another example: a light switch marked OFF. Pressing OFF once or five times leaves the light off, same result. That "same result no matter how many times" idea is called idempotent, and PUT and DELETE work like that OFF button.',
  definition:
    'An HTTP method (verb) tells the server what action to perform on the resource named by the URL. The main methods are GET (read), POST (create or process), PUT (replace), PATCH (partial update), DELETE (remove), HEAD (like GET but headers only) and OPTIONS (which methods are allowed). A method is safe if it does not change server state (GET, HEAD, OPTIONS) and idempotent if repeating it has the same effect as doing it once (safe methods plus PUT and DELETE). In a servlet, HttpServlet.service() reads the method and calls doGet, doPost, doPut, doDelete, doHead, doOptions (and, from Servlet 6.1, doPatch). Any doXxx you do not override answers 405 Method Not Allowed.',
  why: [
    'REST APIs are built on methods: the same URL /orders/7 can be read (GET), replaced (PUT), partly changed (PATCH) or deleted (DELETE).',
    'Safety and idempotency decide what browsers, proxies and retry logic may do automatically: a GET can be cached and retried, a POST payment must not be blindly retried.',
    'Knowing how HttpServlet dispatches methods explains why you get 405 errors and how Spring\'s @GetMapping and @PostMapping sit on top of the same mechanism.',
    'Forms, PRG (Post/Redirect/Get) and the GET-vs-POST difference are classic interview topics for Java web developers.',
  ],
  realWorld: {
    title: 'Managing your addresses on a shopping app',
    text: 'Opening "My Addresses" sends GET /api/addresses. Adding a new one sends POST /api/addresses with the address JSON; the server answers 201. Editing the whole address sends PUT /api/addresses/3 with every field. Changing just the phone number might send PATCH /api/addresses/3 with only {"phone":"..."}. Removing it sends DELETE /api/addresses/3. Before a cross-origin call from the web front end, the browser may first send OPTIONS (a CORS preflight) to check which methods are allowed.',
  },
  internal: [
    'The container parses the request line, for example "PUT /todos?id=1 HTTP/1.1", and stores the method. req.getMethod() returns "PUT".',
    'After running filters, the container calls the servlet\'s public service(ServletRequest, ServletResponse). HttpServlet casts the objects to their HTTP versions and calls protected service(HttpServletRequest, HttpServletResponse).',
    'That service() method is a dispatcher: GET → doGet (with Last-Modified/conditional GET support), HEAD → doHead, POST → doPost, PUT → doPut, DELETE → doDelete, OPTIONS → doOptions, TRACE → doTrace, and in Servlet 6.1 (Tomcat 11) PATCH → doPatch.',
    'The default doGet/doPost/doPut/doDelete/doPatch in HttpServlet send 405 Method Not Allowed (400 for an HTTP/1.0 request). So you override only the methods you support. On Tomcat 10.1 (Servlet 6.0) there is no doPatch, and an unknown method such as PATCH gets 501 Not Implemented instead.',
    'doHead by default runs doGet with a response wrapper that throws away the body but keeps the headers, including Content-Length. doOptions inspects which doXxx methods your class overrides and returns them in the Allow header. TRACE is disabled by Tomcat by default for security.',
    'Request bodies: for POST with Content-Type application/x-www-form-urlencoded, the container parses the body into parameters, so getParameter() works. For PUT, PATCH and DELETE it does not (Tomcat\'s parseBodyMethods defaults to POST only), so you read the body yourself with getReader() or getInputStream(), or use JSON.',
    'Spring\'s DispatcherServlet (through FrameworkServlet) overrides doGet, doPost, doPut, doDelete and service() so every method, including PATCH, goes to its processRequest(). Handler mappings then pick the controller method using the URL plus the HTTP method from @GetMapping, @PostMapping, @PutMapping, @PatchMapping or @DeleteMapping.',
  ],
  syntax: {
    code: `// Classic WAR style: one servlet per resource, annotated
@WebServlet("/todos")
public class TodoServlet extends HttpServlet {
    @Override protected void doGet(HttpServletRequest req, HttpServletResponse resp)    { /* read   */ }
    @Override protected void doPost(HttpServletRequest req, HttpServletResponse resp)   { /* create */ }
    @Override protected void doPut(HttpServletRequest req, HttpServletResponse resp)    { /* replace */ }
    @Override protected void doDelete(HttpServletRequest req, HttpServletResponse resp) { /* delete */ }
    // doPatch not overridden -> 405 on Tomcat 11
}
// (or map it in WEB-INF/web.xml with <servlet> + <servlet-mapping><url-pattern>/todos</url-pattern>)

// CRUD -> REST mapping              Spring MVC equivalent
// GET    /todos        list          @GetMapping("/todos")
// GET    /todos/{id}   read one      @GetMapping("/todos/{id}")
// POST   /todos        create (201)  @PostMapping("/todos")
// PUT    /todos/{id}   replace       @PutMapping("/todos/{id}")
// PATCH  /todos/{id}   partial edit  @PatchMapping("/todos/{id}")
// DELETE /todos/{id}   delete (204)  @DeleteMapping("/todos/{id}")

// HTML forms can only send GET or POST:
// <form method="post" action="/todos/3">
//   <input type="hidden" name="_method" value="delete">   <!-- the hidden _method trick -->
// </form>
// Spring's HiddenHttpMethodFilter turns that POST into DELETE
// (Spring Boot: spring.mvc.hiddenmethod.filter.enabled=true)`,
    note: 'The example registers the servlet programmatically with embedded Tomcat only so that the server and all the client calls fit into one runnable file. In a WAR you would use @WebServlet("/todos") or web.xml.',
  },
  example: {
    title: 'One servlet, many methods: CRUD on an in-memory list, plus HEAD, 405 and OPTIONS',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;
import java.util.*;

public class HttpMethodsDemo {
    public static class TodoServlet extends HttpServlet {
        private final List<String> todos = Collections.synchronizedList(new ArrayList<>());

        @Override   // Read
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.getWriter().print(todos);
        }

        @Override   // Create: form field "task" in the body
        protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            todos.add(req.getParameter("task"));
            resp.setStatus(201);
            resp.getWriter().print("added #" + (todos.size() - 1));
        }

        @Override   // Replace: index in the query string, new text is the raw body
        protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            int id = Integer.parseInt(req.getParameter("id"));
            todos.set(id, req.getReader().readLine());
            resp.getWriter().print("replaced #" + id);
        }

        @Override   // Delete
        protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            todos.remove(Integer.parseInt(req.getParameter("id")));
            resp.setStatus(204);
        }
    }

    static HttpClient client = HttpClient.newHttpClient();
    static String base;

    static void call(String method, String path, String body) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(base + path));
        if (method.equals("POST")) b.header("Content-Type", "application/x-www-form-urlencoded");
        b.method(method, body == null ? HttpRequest.BodyPublishers.noBody()
                                      : HttpRequest.BodyPublishers.ofString(body));
        HttpResponse<String> r = client.send(b.build(), HttpResponse.BodyHandlers.ofString());
        String extra = method.equals("OPTIONS") ? "Allow: " + r.headers().firstValue("Allow").orElse("")
                     : r.statusCode() == 405 ? "Method Not Allowed"
                     : r.body().isEmpty() ? "(no body)" : r.body();
        System.out.printf("%-7s %-12s -> %d %s%n", method, path, r.statusCode(), extra);
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        Tomcat.addServlet(ctx, "todos", new TodoServlet());
        ctx.addServletMappingDecoded("/todos", "todos");
        tomcat.start();
        base = "http://localhost:" + tomcat.getConnector().getLocalPort();

        call("POST", "/todos", "task=Learn+HTTP");
        call("POST", "/todos", "task=Learn+Servlets");
        call("GET", "/todos", null);
        call("PUT", "/todos?id=1", "Learn Spring MVC");
        call("GET", "/todos", null);
        call("DELETE", "/todos?id=0", null);
        call("GET", "/todos", null);
        call("HEAD", "/todos", null);
        call("PATCH", "/todos?id=0", "Learn JPA");
        call("OPTIONS", "/todos", null);
        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `POST    /todos       -> 201 added #0
POST    /todos       -> 201 added #1
GET     /todos       -> 200 [Learn HTTP, Learn Servlets]
PUT     /todos?id=1  -> 200 replaced #1
GET     /todos       -> 200 [Learn HTTP, Learn Spring MVC]
DELETE  /todos?id=0  -> 204 (no body)
GET     /todos       -> 200 [Learn Spring MVC]
HEAD    /todos       -> 200 (no body)
PATCH   /todos?id=0  -> 405 Method Not Allowed
OPTIONS /todos       -> 200 Allow: GET, HEAD, POST, PUT, DELETE, OPTIONS`,
    lineByLine: [
      { lines: '11', text: 'The in-memory "database". One servlet instance serves all requests, possibly on several threads, so the list is wrapped with Collections.synchronizedList.' },
      { lines: '13-16', text: 'doGet: read only. Printing the List uses its toString(), e.g. [Learn HTTP, Learn Servlets]. GET is safe: it changes nothing.' },
      { lines: '18-23', text: 'doPost: create. For a POST with a form-urlencoded body, the container parses the body, so getParameter("task") works. Status 201 Created. Calling POST twice adds two items: POST is not idempotent.' },
      { lines: '25-30', text: 'doPut: replace item id with the new text. The container does NOT parse PUT bodies into parameters, so the id comes from the query string and the text is read with getReader(). Repeating the same PUT gives the same result: idempotent.' },
      { lines: '32-36', text: 'doDelete: Integer.parseInt gives a primitive int, so List.remove(int index) is called (not remove(Object)). Status 204 No Content: success with no body.' },
      { lines: '42-47', text: 'call() builds a request with any method name. POST bodies get a form Content-Type; methods without a body use noBody().' },
      { lines: '48-51', text: 'For OPTIONS we print the Allow header; for 405 a short text instead of Tomcat\'s HTML error page; for empty bodies "(no body)". printf pads the columns. Nothing variable (port, dates) is printed.' },
      { lines: '55-63', text: 'Start embedded Tomcat on a free port and map TodoServlet to /todos.' },
      { lines: '65-71', text: 'Create two todos, list them, replace #1, list, delete #0, list again: the full CRUD cycle.' },
      { lines: '72', text: 'HEAD: HttpServlet\'s built-in doHead runs doGet but discards the body, so we get 200 with headers only.' },
      { lines: '73', text: 'PATCH: we did not override doPatch, so HttpServlet answers 405 Method Not Allowed.' },
      { lines: '74', text: 'OPTIONS: the built-in doOptions lists the methods this class supports. PATCH is missing (not overridden) and TRACE is disabled by Tomcat. Tomcat logs go to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'Tomcat starts with TodoServlet on /todos. The list is empty.',
    'POST task=Learn+HTTP: service() sees "POST", calls doPost. The + in the form body is decoded to a space. Status 201, "added #0". The second POST adds item #1.',
    'GET: service() calls doGet, which prints [Learn HTTP, Learn Servlets].',
    'PUT /todos?id=1 with body "Learn Spring MVC": doPut reads the id from the query and the text from the body, replaces item 1, returns 200.',
    'GET shows the replacement. DELETE /todos?id=0 removes item 0 and returns 204 with no body. GET now shows [Learn Spring MVC].',
    'HEAD: no doHead override, so HttpServlet runs doGet but sends only status and headers (no body).',
    'PATCH: doPatch is inherited from HttpServlet, which sends 405 Method Not Allowed.',
    'OPTIONS: the inherited doOptions replies 200 with Allow: GET, HEAD, POST, PUT, DELETE, OPTIONS, worked out from the methods the class overrides. Tomcat stops.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'How HttpServlet.service() dispatches by method',
    ascii: `  request line: "PUT /todos?id=1 HTTP/1.1"
           │
           ▼
  Tomcat connector ─▶ filter chain ─▶ HttpServlet.service(req, resp)
                                              │  switch on req.getMethod()
       ┌────────┬────────┬────────┬───────────┼─────────┬──────────┬──────────┐
       ▼        ▼        ▼        ▼           ▼         ▼          ▼          ▼
     GET      HEAD     POST      PUT       DELETE     PATCH     OPTIONS     TRACE
    doGet    doHead   doPost    doPut     doDelete   doPatch   doOptions   doTrace
  (yours)  (=doGet,  (yours)   (yours)    (yours)   (inherited (Allow     (disabled
           no body)                                  → 405)    header)    by Tomcat)

  Method   Safe  Idempotent  Typical use            Body
  GET      yes   yes         read                   no
  HEAD     yes   yes         headers only           no
  OPTIONS  yes   yes         allowed methods/CORS   no
  PUT      no    yes         replace                yes
  DELETE   no    yes         delete                 usually no
  POST     no    no          create / process       yes
  PATCH    no    no*         partial update         yes    (*can be made idempotent)`,
  },
  mistakes: [
    { mistake: 'Using GET for actions that change data, like GET /deleteUser?id=5.', fix: 'Crawlers, link prefetchers and caches may call GET URLs on their own. Use POST/DELETE for changes, and keep GET safe.' },
    { mistake: 'Sending passwords or large data in a GET query string.', fix: 'Query strings end up in browser history, server logs and proxy logs, and URLs have practical length limits. Send sensitive or large data in a POST body over HTTPS.' },
    { mistake: 'Calling req.getParameter() for a form-encoded PUT body and getting null.', fix: 'Servlet containers only parse form bodies for POST. Read the body with getReader() (or use JSON with Jackson / Spring @RequestBody).' },
    { mistake: 'Overriding service() in your servlet "to handle everything" and wondering why doGet is never called.', fix: 'HttpServlet.service() is what dispatches to doGet/doPost. Override the doXxx methods instead, or call super.service().' },
    { mistake: 'Returning a page directly after a successful form POST.', fix: 'Refreshing then re-submits the POST (duplicate orders). Use PRG: after POST, sendRedirect to a GET page.' },
    { mistake: 'Blindly retrying a failed POST /payments.', fix: 'POST is not idempotent, so a retry may charge twice. Use an idempotency key header or make the operation idempotent on the server.' },
  ],
  realTimeUsage: [
    'Spring @RestController classes map CRUD to @GetMapping, @PostMapping, @PutMapping, @PatchMapping and @DeleteMapping, each a shortcut for @RequestMapping(method = RequestMethod.X).',
    'Spring Data REST and typical JPA-backed services follow the same mapping: POST → repository.save(new entity), PUT → load and replace all fields, PATCH → update only provided fields, DELETE → deleteById.',
    'Spring answers 405 automatically when a URL exists but the method has no handler (HttpRequestMethodNotSupportedException), and includes an Allow header.',
    'Spring Security protects state-changing methods (POST, PUT, PATCH, DELETE) with CSRF tokens by default for browser sessions, while GET, HEAD, OPTIONS and TRACE are not checked.',
    'Server-rendered Spring MVC apps use the PRG pattern with return "redirect:/orders" plus RedirectAttributes flash messages; Thymeleaf forms can use th:method="delete" with HiddenHttpMethodFilter.',
  ],
  interview: [
    {
      q: 'What is the difference between GET and POST?',
      a: 'GET requests a representation of a resource. It is safe and idempotent, sends input in the query string, can be bookmarked and cached, and should not change server state. POST submits data in the request body for the server to process, usually creating something. It is neither safe nor idempotent, is not cached by default, and browsers warn before re-submitting it. POST is not "secure" by itself; only HTTPS encrypts data, but POST keeps data out of URLs and logs. In servlets, GET goes to doGet and POST to doPost.',
      followUps: ['Can a GET request have a body? (Technically possible but has no defined meaning; avoid it.)', 'Why are GET URLs a bad place for passwords?'],
    },
    {
      q: 'Explain safe and idempotent methods. Is PUT idempotent? Is PATCH?',
      a: 'Safe methods do not change server state: GET, HEAD, OPTIONS (and TRACE). Idempotent methods produce the same server state whether sent once or many times: all safe methods plus PUT and DELETE. PUT /users/5 with the same full body leaves the same result each time; DELETE /users/5 leaves user 5 gone each time even if later calls return 404. POST is neither. PATCH is not guaranteed idempotent: {"op":"increment"} changes state each time, but a PATCH that sets fields to fixed values happens to be idempotent.',
      followUps: ['Why does idempotency matter for retries and load balancers?', 'How do payment APIs make POST safe to retry? (Idempotency-Key header)'],
    },
    {
      q: 'How does HttpServlet decide which doXxx method to call, and when do you get 405?',
      a: 'The container calls service(ServletRequest, ServletResponse). HttpServlet casts to HTTP types and its protected service() switches on req.getMethod(): GET → doGet (with conditional-GET checks), HEAD → doHead, POST → doPost, PUT → doPut, DELETE → doDelete, OPTIONS → doOptions, TRACE → doTrace and, from Servlet 6.1, PATCH → doPatch. The inherited default versions of doGet/doPost/doPut/doDelete/doPatch send 405 Method Not Allowed. So if you only override doGet and someone POSTs, they get 405. doHead and doOptions have useful defaults built on top of your doGet and your overrides.',
      followUps: ['What did Tomcat 10.1 return for PATCH on a plain HttpServlet? (501)', 'How does Spring\'s FrameworkServlet handle PATCH?'],
    },
    {
      q: 'What is the PRG (Post/Redirect/Get) pattern?',
      a: 'After processing a form POST successfully, the server does not render the result page directly. It responds with a redirect (302 or 303) to a GET URL such as /orders/42. The browser follows it with a GET and shows that page. If the user now refreshes or bookmarks, only the harmless GET repeats, so the order is not submitted twice. In servlets this is resp.sendRedirect(...) at the end of doPost; in Spring MVC it is return "redirect:/orders/42", often with flash attributes for a success message.',
      followUps: ['Why is 303 See Other technically the most precise status here?', 'How do flash attributes survive the redirect? (stored briefly in the session)'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which HTTP method is normally used to create a new resource in a REST API?',
      options: ['GET', 'POST', 'HEAD', 'OPTIONS'], answer: 1,
      explanation: 'POST /todos asks the server to create a new item; the server usually answers 201 Created.',
      whyWrong: ['GET only reads.', '', 'HEAD reads headers only.', 'OPTIONS asks which methods are allowed.'],
    },
    {
      difficulty: 'BASIC', question: 'Which set contains only safe methods?',
      options: ['GET, POST, PUT', 'PUT, DELETE', 'POST, PATCH', 'GET, HEAD, OPTIONS'], answer: 3,
      explanation: 'Safe methods do not change server state. GET, HEAD and OPTIONS are safe.',
      whyWrong: ['POST and PUT change state.', 'PUT and DELETE are idempotent but not safe.', 'Both change state.', ''],
    },
    {
      difficulty: 'BASIC', question: 'Which methods can a plain HTML <form> send without JavaScript?',
      options: ['Only GET and POST', 'GET, POST, PUT and DELETE', 'Any HTTP method', 'Only POST'], answer: 0,
      explanation: 'HTML forms support method="get" and method="post" (plus "dialog" for dialogs, which sends no request). Frameworks simulate PUT/DELETE with a hidden _method field.',
      whyWrong: ['', 'Forms cannot send PUT or DELETE directly.', 'Other methods need JavaScript (fetch) or the _method trick.', 'GET forms are also allowed (e.g. search forms).'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'This servlet is mapped to /greet. A client sends POST /greet. What status does it get?',
      code: `public class GreetServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        resp.getWriter().print("hi");
    }
}`,
      options: ['200, body "hi"', '404 Not Found', '405 Method Not Allowed', '500 Internal Server Error'], answer: 2,
      explanation: 'service() dispatches POST to doPost. The inherited doPost sends 405. (Verified on Tomcat 11.)',
      whyWrong: ['POST does not fall back to doGet.', 'The URL is mapped; only the method is unsupported.', '', 'No exception is thrown; 405 is a deliberate response.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which methods are idempotent but NOT safe?',
      options: ['GET and HEAD', 'PUT and DELETE', 'POST and PATCH', 'OPTIONS and TRACE'], answer: 1,
      explanation: 'PUT and DELETE change state, but repeating them gives the same final state.',
      whyWrong: ['They are both safe and idempotent.', '', 'POST is neither; PATCH is not guaranteed idempotent.', 'Both are safe.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The servlet from the previous question (only doGet overridden) receives HEAD /greet. What comes back?',
      options: ['405, because doHead is not overridden', '200 with body "hi"', '501 Not Implemented', '200 with headers (including Content-Length: 2) but no body'], answer: 3,
      explanation: 'HttpServlet\'s default doHead runs doGet with a wrapper that counts but discards the body, so headers such as Content-Length match the GET response. (Verified on Tomcat 11.)',
      whyWrong: ['doHead has a working default built on doGet.', 'A HEAD response never has a body.', 'HEAD is fully supported by HttpServlet.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'A client sends PUT /u with Content-Type application/x-www-form-urlencoded and body task=Read. What does this servlet print on Tomcat 11?',
      code: `protected void doPut(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
    resp.getWriter().print("task=" + req.getParameter("task"));
}`,
      options: ['task=Read', 'task=', 'task=null', 'It throws IllegalStateException'], answer: 2,
      explanation: 'The container parses form bodies into parameters only for POST (Tomcat\'s parseBodyMethods defaults to "POST"). For PUT, getParameter returns null; read the body with getReader(). (Verified: the same request as POST prints task=Read.)',
      whyWrong: ['That is what a POST would print.', 'getParameter returns null, not an empty string, for a missing parameter.', '', 'Nothing illegal happens; the parameter is simply absent.'],
    },
    {
      difficulty: 'ADVANCED', question: 'What problem does the Post/Redirect/Get pattern solve?',
      options: ['Refreshing the result page re-submits the form and duplicates the action', 'It makes POST requests faster', 'It hides the URL from the user', 'It lets HTML forms send PUT'], answer: 0,
      explanation: 'After a POST the server redirects to a GET page, so a refresh repeats only the safe GET.',
      whyWrong: ['', 'It adds one extra round trip; speed is not the goal.', 'The final URL is visible and bookmarkable.', 'That is the hidden _method trick.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'What is the difference between PUT and PATCH?',
      options: ['PUT is for creating, PATCH is for deleting', 'PUT replaces the whole resource with the sent representation; PATCH applies a partial change', 'PATCH is just an alias of POST', 'There is no difference in REST'], answer: 1,
      explanation: 'PUT /users/5 sends the full user; missing fields are typically cleared. PATCH /users/5 sends only the fields to change. PUT is idempotent; PATCH is not guaranteed to be.',
      whyWrong: ['Neither is defined that way; DELETE deletes.', '', 'PATCH has its own semantics (RFC 5789).', 'They differ in meaning and in idempotency.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'How does Spring MVC route GET and POST requests for the same URL to different controller methods?',
      options: ['Spring creates one servlet per controller method', 'Spring replaces HttpServlet with its own HTTP server', 'DispatcherServlet receives every method (FrameworkServlet overrides doGet, doPost, service() and so on) and the handler mapping matches URL plus method from @GetMapping / @PostMapping', 'It uses the hidden _method field for every request'], answer: 2,
      explanation: 'All methods flow into DispatcherServlet\'s processRequest(); RequestMappingHandlerMapping then picks the method whose path and HTTP method match. No match for the method gives 405.',
      whyWrong: ['There is normally a single DispatcherServlet.', 'Spring MVC runs on the Servlet API inside Tomcat.', '', '_method is only used for HTML forms with HiddenHttpMethodFilter.'],
    },
  ],
  keyDefinitions: [
    { term: 'HTTP method', meaning: 'The verb in the request line telling the server what to do: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS.' },
    { term: 'Safe', meaning: 'Does not change server state (GET, HEAD, OPTIONS).' },
    { term: 'Idempotent', meaning: 'Same effect whether sent once or many times (safe methods, PUT, DELETE).' },
    { term: 'service()', meaning: 'HttpServlet method that reads the HTTP method and dispatches to the matching doXxx.' },
    { term: '405 Method Not Allowed', meaning: 'The URL exists but does not support this method; HttpServlet\'s default doXxx behaviour.' },
    { term: 'PRG', meaning: 'Post/Redirect/Get: redirect after a successful POST so refresh repeats only a GET.' },
    { term: 'HiddenHttpMethodFilter', meaning: 'Spring filter that turns a POST with _method=put/delete/patch into that method.' },
  ],
  importantNotes: [
    'Override only the doXxx methods you support; the rest return 405 automatically.',
    'doPatch exists from Servlet 6.1 (Tomcat 11); on Tomcat 10.1 a PATCH to a plain HttpServlet returns 501.',
    'HEAD and OPTIONS work for free: doHead reuses doGet, doOptions builds the Allow header.',
    'getParameter() reads form bodies only for POST; read PUT/PATCH bodies yourself.',
    'Never change data with GET; never put secrets in query strings.',
  ],
  quickRevision: [
    'GET read, POST create, PUT replace, PATCH partial update, DELETE remove, HEAD headers only, OPTIONS allowed methods.',
    'Safe: GET, HEAD, OPTIONS. Idempotent: those + PUT, DELETE.',
    'service() → doGet/doPost/doPut/doDelete/... ; not overridden → 405.',
    'Spring: @GetMapping, @PostMapping, @PutMapping, @PatchMapping, @DeleteMapping.',
    'Forms: only GET/POST; _method + HiddenHttpMethodFilter for PUT/DELETE.',
    'PRG: POST → 302/303 redirect → GET.',
  ],
}
