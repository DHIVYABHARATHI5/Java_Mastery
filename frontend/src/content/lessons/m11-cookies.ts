import type { Lesson } from '../types'

export const cookies: Lesson = {
  slug: 'm11-cookies',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x)',
  readMinutes: 20,
  kidExplanation:
    'When you visit your favourite ice-cream shop, the shopkeeper gives you a small stamp card: "Likes chocolate, visited 3 times". You keep the card in your pocket and show it every time you come back, so the shopkeeper knows what you like. A cookie is that little card. The website (shopkeeper) writes something small on it, your browser (pocket) keeps it, and shows it back to the same website on every visit.',
  simplerExplanation:
    'A cookie is a tiny note, a name and a value like theme=dark, that a website asks your browser to remember and send back next time. Another example: a library slip tucked inside a book that says "Return by 20th". The library wrote it, you carry it, and you hand it back with the book. The slip has a date on it, and after that date it is useless, just like a cookie\'s expiry.',
  definition:
    'An HTTP cookie is a small name=value pair that a server asks the browser to store, using the Set-Cookie response header. The browser sends matching cookies back in the Cookie request header on later requests to the same site and path, until they expire or are deleted. In the Servlet API a cookie is a jakarta.servlet.http.Cookie object: you add it with response.addCookie(cookie) and read incoming ones with request.getCookies(). Attributes such as Max-Age, Path, Domain, Secure, HttpOnly and SameSite control lifetime, scope and security.',
  why: [
    'HTTP is stateless; cookies are the standard way to carry a small piece of state (most often a session ID) from one request to the next.',
    'They remember preferences without a login: language, theme, "remember me", recently viewed items, consent choices.',
    'The JSESSIONID cookie is what makes HttpSession work, so understanding cookies is required to understand sessions and login security.',
    'Security attributes (HttpOnly, Secure, SameSite) are the main defence against cookie theft by XSS and against CSRF; misconfigured cookies are a common audit finding.',
    'Privacy law (GDPR and the EU ePrivacy rules) requires consent for non-essential cookies, so developers must know which cookies an app sets and why.',
  ],
  realWorld: {
    title: 'Language preference on a travel site',
    text: 'You open a train booking site and choose Tamil. The server replies with Set-Cookie: lang=ta; Max-Age=31536000; Path=/ so the browser remembers your choice for a year. Next week you open the site again; the browser automatically sends Cookie: lang=ta and the first page is already in Tamil. Your login, however, is tracked by a separate JSESSIONID cookie marked HttpOnly and Secure, which disappears when the session ends, and the site never stores your card number or password in a cookie.',
  },
  internal: [
    'Response side: each Cookie added with response.addCookie() becomes one Set-Cookie header, e.g. Set-Cookie: theme=dark; Max-Age=604800; Path=/. Several cookies mean several Set-Cookie headers, never one combined header.',
    'Request side: the browser joins all matching cookies into ONE header, Cookie: theme=dark; lang=ta. Only names and values are sent back; attributes like Path or Max-Age are never sent to the server, so getCookies() returns cookies whose getMaxAge() and getPath() are not the original values.',
    'request.getCookies() returns Cookie[] or null when the request has no cookies. Always check for null before looping. There is no getCookie(name) method; you loop and compare names (Spring offers @CookieValue("lang") and WebUtils.getCookie as shortcuts).',
    'Lifetime with setMaxAge(seconds): a negative value (the default, -1) means a session cookie, deleted when the browser is closed; a positive value means a persistent cookie that lives that many seconds (Tomcat writes both Max-Age and an Expires date); 0 means delete now. To delete a cookie, send one with the same name, path and domain and max-age 0. Tomcat expresses this with an Expires date in 1970.',
    'Scope: setPath("/") sends the cookie for every path of the site; without it the default path is the directory of the request URL that set it. setDomain("example.com") shares the cookie with subdomains; without it the cookie is host-only. A cookie can only be deleted or overwritten with the same name, path and domain.',
    'Security flags: setHttpOnly(true) hides the cookie from JavaScript (document.cookie), limiting damage from XSS. setSecure(true) tells the browser to send it only over HTTPS. SameSite=Strict sends it only on requests started from the same site, SameSite=Lax (what Chromium-based browsers such as Chrome and Edge assume when the attribute is missing) also sends it on top-level link navigations, and SameSite=None allows cross-site use but requires Secure. SameSite blocks most CSRF attacks.',
    'SameSite in Java: older Servlet APIs had no method for it. Servlet 6.0 (Jakarta EE 10) added Cookie.setAttribute(name, value) for any attribute, so cookie.setAttribute("SameSite", "Strict") works on Tomcat 10.1+ and 11. For the session cookie, Tomcat also has a sameSiteCookies setting on its CookieProcessor, and Spring Boot has server.servlet.session.cookie.same-site.',
    'Rules for names and values (RFC 6265, enforced by Tomcat\'s Rfc6265CookieProcessor): names must be valid tokens (no spaces, commas, semicolons, =), and values cannot contain spaces, commas, semicolons, double quotes or backslashes. new Cookie("my cookie", "x") throws IllegalArgumentException; a value with a space fails when the response header is generated. Encode such values (URL or Base64) first.',
    'Limits: browsers must support at least 4096 bytes per cookie (name + value + attributes), at least 50 cookies per domain and 3000 in total (RFC 6265 minimums); real browsers are close to these numbers. Every cookie is sent with every matching request, so large cookies slow down every page and image request.',
  ],
  syntax: {
    code: `// ---- Create and send ----
Cookie c = new Cookie("theme", "dark");     // name must be a valid token
c.setMaxAge(7 * 24 * 60 * 60);              // >0 persistent (seconds), -1 session, 0 delete
c.setPath("/");                             // whole application
c.setDomain("example.com");                 // optional: share with subdomains
c.setHttpOnly(true);                        // not readable from JavaScript
c.setSecure(true);                          // HTTPS only
c.setAttribute("SameSite", "Strict");       // Servlet 6.0+: Strict | Lax | None
response.addCookie(c);                      // -> one Set-Cookie header

// ---- Read (can be null!) ----
Cookie[] all = request.getCookies();
if (all != null) {
    for (Cookie k : all) {
        if ("theme".equals(k.getName())) { String theme = k.getValue(); }
    }
}

// ---- Delete: same name + path (+ domain), max-age 0 ----
Cookie del = new Cookie("theme", "");
del.setMaxAge(0);
del.setPath("/");
response.addCookie(del);

// ---- Spring MVC equivalents ----
@GetMapping("/home")
String home(@CookieValue(name = "theme", defaultValue = "light") String theme) { ... }

ResponseCookie rc = ResponseCookie.from("theme", "dark")
        .maxAge(Duration.ofDays(7)).path("/").httpOnly(true)
        .secure(true).sameSite("Strict").build();
return ResponseEntity.ok().header(HttpHeaders.SET_COOKIE, rc.toString()).body(page);

<!-- WEB-INF/web.xml : session cookie (JSESSIONID) settings in a WAR -->
<session-config>
    <cookie-config>
        <http-only>true</http-only>
        <secure>true</secure>
    </cookie-config>
</session-config>`,
    note: 'In a WAR the servlets would be annotated with @WebServlet; the example registers them programmatically so the whole demo runs as one file. Spring\'s ResponseCookie is a convenient builder for the Set-Cookie header.',
  },
  example: {
    title: 'Setting, reading and deleting cookies on real embedded Tomcat',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.io.PrintWriter;
import java.net.CookieManager;
import java.net.URI;
import java.net.http.*;

public class Main {
    public static class SetCookieServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            Cookie theme = new Cookie("theme", "dark");
            theme.setMaxAge(7 * 24 * 60 * 60);         // persistent: 7 days
            theme.setPath("/");
            resp.addCookie(theme);

            Cookie lang = new Cookie("lang", "ta");    // no max-age: session cookie
            lang.setPath("/");
            resp.addCookie(lang);

            Cookie cart = new Cookie("cartId", "C1001");
            cart.setPath("/");
            cart.setHttpOnly(true);                     // JavaScript cannot read it
            cart.setAttribute("SameSite", "Lax");       // Servlet 6.0+
            resp.addCookie(cart);

            Cookie consent = new Cookie("consent", "yes");
            consent.setPath("/");
            consent.setSecure(true);                    // HTTPS only
            consent.setHttpOnly(true);
            consent.setAttribute("SameSite", "Strict");
            resp.addCookie(consent);
            resp.getWriter().println("4 cookies set");
        }
    }

    public static class ReadCookieServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            PrintWriter out = resp.getWriter();
            Cookie[] cookies = req.getCookies();        // null when none were sent!
            if (cookies == null) {
                out.println("no cookies");
                return;
            }
            StringBuilder sb = new StringBuilder();
            for (Cookie c : cookies) sb.append(c.getName()).append('=').append(c.getValue()).append(' ');
            out.println(sb.toString().trim());
        }
    }

    public static class DeleteCookieServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            Cookie theme = new Cookie("theme", "");
            theme.setMaxAge(0);                         // 0 = delete now
            theme.setPath("/");                         // must match the original path
            resp.addCookie(theme);
            resp.getWriter().println("theme deleted");
        }
    }

    static int port;

    static void get(HttpClient c, String path) throws Exception {
        HttpResponse<String> r = c.send(
            HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(),
            HttpResponse.BodyHandlers.ofString());
        System.out.println("GET " + path + " -> " + r.body().trim());
        for (String h : r.headers().allValues("Set-Cookie")) {
            // hide only the moving "now + 7 days" date so the output is repeatable
            h = h.replaceFirst("Expires=(?!Thu, 01 Jan 1970)[^;]+", "Expires=<now + 7 days>");
            System.out.println("  Set-Cookie: " + h);
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("", null);
        Tomcat.addServlet(ctx, "set", new SetCookieServlet());
        Tomcat.addServlet(ctx, "read", new ReadCookieServlet());
        Tomcat.addServlet(ctx, "delete", new DeleteCookieServlet());
        ctx.addServletMapping("/set", "set");
        ctx.addServletMapping("/read", "read");
        ctx.addServletMapping("/delete", "delete");
        tomcat.start();
        port = tomcat.getConnector().getLocalPort();

        HttpClient browser = HttpClient.newBuilder().cookieHandler(new CookieManager()).build();
        get(browser, "/set");
        get(browser, "/read");
        get(browser, "/delete");
        get(browser, "/read");
        get(HttpClient.newHttpClient(), "/read");   // a client that never stores cookies

        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `GET /set -> 4 cookies set
  Set-Cookie: theme=dark; Expires=<now + 7 days>; Max-Age=604800; Path=/
  Set-Cookie: lang=ta; Path=/
  Set-Cookie: cartId=C1001; Path=/; HttpOnly; SameSite=Lax
  Set-Cookie: consent=yes; Path=/; Secure; HttpOnly; SameSite=Strict
GET /read -> theme=dark lang=ta cartId=C1001
GET /delete -> theme deleted
  Set-Cookie: theme=; Expires=Thu, 01 Jan 1970 00:00:10 GMT; Path=/
GET /read -> lang=ta cartId=C1001
GET /read -> no cookies`,
    lineByLine: [
      { lines: '1-8', text: 'Servlet API (Cookie lives in jakarta.servlet.http), embedded Tomcat and the JDK HttpClient. CookieManager gives the client browser-like cookie storage. Compile and run with tomcat-embed-core on the classpath; Tomcat logs go to stderr and the output shown is stdout only.' },
      { lines: '14-17', text: 'A persistent cookie: setMaxAge takes seconds (604800 = 7 days). Tomcat writes both Expires (an absolute date) and Max-Age; Max-Age wins in modern browsers.' },
      { lines: '19-21', text: 'No setMaxAge call, so the default -1 applies: a session cookie, which the browser drops when it is closed. Tomcat writes no Expires or Max-Age at all.' },
      { lines: '23-27', text: 'HttpOnly stops JavaScript from reading the cookie. setAttribute("SameSite", "Lax") is the Servlet 6.0 way to add SameSite; Tomcat 11 writes it at the end of the header.' },
      { lines: '29-34', text: 'A cookie with Secure, HttpOnly and SameSite=Strict. Secure means "only send over HTTPS", which matters in the next request.' },
      { lines: '43-47', text: 'getCookies() returns null (not an empty array) when the request carried no Cookie header. Forgetting this check is a classic NullPointerException.' },
      { lines: '48-50', text: 'Only names and values arrive at the server; the browser never sends back Path, Max-Age or the security flags.' },
      { lines: '57-60', text: 'Deleting means overwriting: same name and path, empty value, max age 0. Tomcat expresses it as an Expires date in 1970, which every browser treats as "remove now".' },
      { lines: '67-77', text: 'Sends a GET and prints the body plus every raw Set-Cookie header exactly as Tomcat produced it. Only the Expires date of the 7-day cookie changes every run, so that one value is masked; everything else is the real header.' },
      { lines: '79-92', text: 'Starts embedded Tomcat on a free port and maps three servlets programmatically.' },
      { lines: '94-99', text: 'The browser-like client sets cookies, reads them back, deletes theme and reads again. The last request uses a fresh client that never stores cookies.' },
      { lines: '101-102', text: 'Stops Tomcat so the program exits.' },
    ],
  },
  execution: [
    'Tomcat starts with /set, /read and /delete. The "browser" client has a CookieManager.',
    'GET /set: the servlet adds four cookies and Tomcat sends four separate Set-Cookie headers. Attribute order in Tomcat 11 is name=value, Expires, Max-Age, Domain, Path, Secure, HttpOnly, then SameSite. The CookieManager stores all four.',
    'GET /read: the client sends one Cookie header with theme, lang and cartId. consent is NOT sent because it is marked Secure and this connection is plain http://localhost. The servlet prints the three name=value pairs.',
    'GET /delete: the servlet sends theme with an empty value and max age 0. Tomcat writes Expires=Thu, 01 Jan 1970 00:00:10 GMT; the CookieManager sees a past expiry and removes theme.',
    'GET /read: now only lang and cartId are sent.',
    'A new HttpClient without a cookie handler calls /read: no Cookie header is sent, getCookies() returns null and the servlet prints "no cookies".',
    'Tomcat stops and the program exits.',
  ],
  diagram: {
    title: 'Set-Cookie and Cookie headers between browser and server',
    ascii: `  Browser (cookie jar)                              Server (Tomcat)
       │  GET /set                                         │
       │──────────────────────────────────────────────────▶│ resp.addCookie(...) x4
       │  HTTP/1.1 200                                     │
       │  Set-Cookie: theme=dark; Expires=...; Max-Age=604800; Path=/
       │  Set-Cookie: lang=ta; Path=/                      │
       │  Set-Cookie: cartId=C1001; Path=/; HttpOnly; SameSite=Lax
       │  Set-Cookie: consent=yes; Path=/; Secure; HttpOnly; SameSite=Strict
       │◀──────────────────────────────────────────────────│
  jar: theme(7d) lang(session) cartId consent(HTTPS only)
       │  GET /read                                        │
       │  Cookie: theme=dark; lang=ta; cartId=C1001        │  (no consent: not HTTPS)
       │──────────────────────────────────────────────────▶│ req.getCookies()
       │                                                   │
  ┌─────────────┬──────────────────┬──────────────────┬────────────────────┐
  │             │ Cookie           │ HttpSession      │ localStorage       │
  ├─────────────┼──────────────────┼──────────────────┼────────────────────┤
  │ Stored in   │ browser          │ server memory/DB │ browser            │
  │ Size        │ ~4 KB each       │ server limited   │ ~5 MB per origin   │
  │ Sent to srv │ every request    │ only the ID      │ never (JS sends)   │
  │ JS access   │ yes unless       │ no               │ yes, always        │
  │             │ HttpOnly         │                  │                    │
  │ Lifetime    │ session/Max-Age  │ idle timeout     │ until cleared      │
  └─────────────┴──────────────────┴──────────────────┴────────────────────┘`,
  },
  mistakes: [
    { mistake: 'Looping over request.getCookies() without checking for null.', fix: 'getCookies() returns null when no cookies were sent. Check for null (or use Spring\'s @CookieValue with a default).' },
    { mistake: 'Storing passwords, card numbers, roles or prices in cookies.', fix: 'Users can read and edit cookies. Store only an opaque ID or non-sensitive preferences; keep real data on the server (session or database). If integrity matters, sign the value.' },
    { mistake: 'Trying to delete a cookie with setMaxAge(0) but a different path than it was created with.', fix: 'A cookie is identified by name + domain + path. Use exactly the same path (and domain) when deleting or overwriting.' },
    { mistake: 'Putting spaces, commas or semicolons in a value, e.g. new Cookie("note", "hello world").', fix: 'Tomcat rejects it with IllegalArgumentException when writing the header. URL-encode or Base64-encode the value first.' },
    { mistake: 'Forgetting HttpOnly and Secure on session or auth cookies.', fix: 'Set HttpOnly to block JavaScript access (XSS), Secure to require HTTPS, and SameSite (Lax or Strict) to reduce CSRF.' },
    { mistake: 'Expecting getMaxAge() or getPath() on a cookie read from the request to return what you set.', fix: 'Browsers send only name=value back. Attributes exist only in the Set-Cookie header.' },
  ],
  realTimeUsage: [
    'Every Spring Boot web application with sessions sends a JSESSIONID cookie; it is configured through server.servlet.session.cookie.name, .http-only, .secure, .same-site and .max-age.',
    'Spring Security\'s remember-me feature stores a token in a remember-me cookie (hash-based or persistent token in a database), and its CookieCsrfTokenRepository puts the CSRF token in an XSRF-TOKEN cookie for JavaScript frontends such as Angular.',
    'Spring MVC reads cookies with @CookieValue and builds Set-Cookie headers with ResponseCookie; CookieLocaleResolver stores the user\'s chosen language in a cookie.',
    'API gateways and BFF (backend-for-frontend) setups often keep OAuth2 tokens on the server and give the browser only an HttpOnly, Secure, SameSite session cookie, instead of putting tokens in localStorage where XSS can steal them.',
    'Sites serving EU users show a consent banner and set analytics or advertising cookies only after consent, as required by GDPR and the ePrivacy Directive; strictly necessary cookies such as the session cookie do not need consent.',
  ],
  interview: [
    {
      q: 'What is a cookie and how does it travel between browser and server?',
      a: 'A cookie is a small name=value pair stored by the browser on the server\'s request. The server sends it with a Set-Cookie response header (one header per cookie, with attributes such as Max-Age, Path, Domain, Secure, HttpOnly, SameSite). On later requests that match the domain and path, the browser sends all matching cookies in a single Cookie request header containing only names and values. In servlets you create jakarta.servlet.http.Cookie objects, add them with response.addCookie() and read them with request.getCookies(), which can return null.',
      followUps: ['How do you delete a cookie?', 'Why does getMaxAge() of an incoming cookie not show the original value?'],
    },
    {
      q: 'Explain the difference between session cookies and persistent cookies.',
      a: 'A session cookie has no Max-Age or Expires attribute (Servlet default maxAge -1); the browser keeps it only until it is closed. A persistent cookie has a positive Max-Age (or Expires) and survives browser restarts until it expires. Setting Max-Age to 0 deletes the cookie. Note that a "session cookie" is not the same as the HTTP session: JSESSIONID is usually a session cookie, but the HttpSession on the server has its own idle timeout.',
      followUps: ['What does Tomcat write for setMaxAge(0)?', 'Can a session outlive its cookie, or the other way round?'],
    },
    {
      q: 'What do HttpOnly, Secure and SameSite do, and which attacks do they prevent?',
      a: 'HttpOnly hides the cookie from JavaScript (document.cookie), so an XSS bug cannot simply read and steal the session ID. Secure makes the browser send the cookie only over HTTPS, protecting it from network sniffing. SameSite controls whether the cookie is sent with cross-site requests: Strict never, Lax only on top-level navigations such as clicking a link, None always (and then Secure is required). SameSite is a strong CSRF defence. In Servlet 6.0 you set it with cookie.setAttribute("SameSite", "Lax"); in Spring Boot, server.servlet.session.cookie.same-site.',
      followUps: ['Does HttpOnly prevent XSS?', 'Why would a site need SameSite=None?'],
    },
    {
      q: 'Cookies vs HttpSession vs localStorage: when do you use which?',
      a: 'Cookies are small (about 4 KB each), sent automatically on every request, and good for a session ID or small preferences. HttpSession keeps data on the server and needs only the ID from the client, so it is right for login state, carts and anything sensitive. localStorage holds several megabytes per origin in the browser, is never sent automatically, and is always readable by JavaScript, so it suits UI state but not secrets or tokens (XSS can read it). For authentication in browsers, an HttpOnly, Secure, SameSite cookie is generally safer than a token in localStorage.',
      followUps: ['What are the size and count limits of cookies?', 'Where would you store a JWT in a single-page app?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'Which HTTP header does the server use to ask the browser to store a cookie?',
      options: ['Cookie', 'Set-Cookie', 'Store-Cookie', 'Authorization'], answer: 1,
      explanation: 'The server sends Set-Cookie in the response; the browser sends Cookie in later requests.',
      whyWrong: ['Cookie is the request header sent by the browser.', '', 'There is no such header.', 'Authorization carries credentials such as Bearer tokens.'],
    },
    {
      difficulty: 'BASIC', question: 'What does request.getCookies() return when the request has no cookies?',
      options: ['An empty array', 'null', 'A Cookie with an empty name', 'It throws an exception'], answer: 1,
      explanation: 'It returns null, so always check before looping. (Verified on Tomcat 11.)',
      whyWrong: ['It is not an empty array; this is a well-known trap.', '', 'No placeholder cookie is created.', 'It does not throw.'],
    },
    {
      difficulty: 'BASIC', question: 'Which setMaxAge value deletes a cookie?',
      options: ['-1', '1', '0', 'Integer.MAX_VALUE'], answer: 2,
      explanation: '0 tells the browser to remove the cookie now. -1 means a session cookie.',
      whyWrong: ['-1 is the default: a session cookie.', 'That keeps it for one second.', '', 'That keeps it for decades.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'What happens with this code on Tomcat 11?',
      code: `Cookie c = new Cookie("my cookie", "x");`,
      options: ['A cookie named "my cookie" is created', 'The space is replaced with an underscore', 'It compiles but is silently ignored', 'IllegalArgumentException: the name is not a valid token'], answer: 3,
      explanation: 'Cookie names must be RFC 6265 tokens; Tomcat throws IllegalArgumentException ("Cookie name [my cookie] is a reserved token"). (Verified.)',
      whyWrong: ['Spaces are not allowed in names.', 'No automatic replacement happens.', 'It fails immediately at construction.', ''],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A cookie is set with setSecure(true). The site is opened at http://localhost:8080. What happens on the next request?',
      options: ['The browser does not send the cookie because the connection is not HTTPS', 'The cookie is sent normally', 'The server throws an exception', 'The cookie is converted to a session cookie'], answer: 0,
      explanation: 'Secure cookies are sent only over HTTPS. The runnable example shows consent=yes missing from the Cookie header for this reason.',
      whyWrong: ['', 'Secure prevents sending over plain HTTP.', 'Nothing fails on the server; the cookie is simply absent.', 'Secure does not change the lifetime.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which line adds SameSite=Strict to a cookie using the Servlet 6.0 API?',
      options: ['c.setSameSite(true)', 'c.setAttribute("SameSite", "Strict")', 'c.setComment("SameSite=Strict")', 'response.setHeader("SameSite", "Strict")'], answer: 1,
      explanation: 'Servlet 6.0 added Cookie.setAttribute(name, value). Tomcat 11 writes "; SameSite=Strict" into the Set-Cookie header (verified).',
      whyWrong: ['There is no setSameSite method in the Servlet API.', '', 'Comments were deprecated and are not SameSite.', 'SameSite is a cookie attribute, not a separate response header.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A cookie was created with path "/shop". This code runs in a servlet at /account. Why does the cookie survive?',
      code: `Cookie c = new Cookie("cart", "");
c.setMaxAge(0);
response.addCookie(c);`,
      options: ['setMaxAge(0) only works in Firefox', 'An empty value is not allowed', 'The path does not match: without setPath("/shop") the delete targets the default path /, so a different cookie is "deleted"', 'Cookies can only be deleted by JavaScript'], answer: 2,
      explanation: 'A cookie is identified by name, domain and path. The delete must use the same path, so add c.setPath("/shop").',
      whyWrong: ['Max-Age=0 or a past Expires works in all browsers.', 'Empty values are valid.', '', 'Servers delete cookies all the time with Set-Cookie.'],
    },
    {
      difficulty: 'ADVANCED', question: 'Which statement about cookies read on the server is TRUE?',
      options: ['getMaxAge() returns the value the server originally set', 'The browser sends only name=value pairs, so attributes like Path, Max-Age and HttpOnly are not available', 'The browser sends one Cookie header per cookie with all attributes', 'getCookies() includes cookies from other domains'], answer: 1,
      explanation: 'The Cookie request header contains only name=value pairs joined by "; ".',
      whyWrong: ['Attributes are not sent back, so the original max age is unknown.', '', 'All cookies share one Cookie header and carry no attributes.', 'Browsers send only cookies that match the request\'s domain and path.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'An auditor says "session cookie readable by JavaScript". Which fix addresses that finding?',
      options: ['Set HttpOnly on the session cookie', 'Increase the session timeout', 'Set the cookie path to /', 'Base64-encode the session ID'], answer: 0,
      explanation: 'HttpOnly prevents document.cookie access. In Spring Boot: server.servlet.session.cookie.http-only=true (Tomcat sets HttpOnly on JSESSIONID by default).',
      whyWrong: ['', 'Timeout is about lifetime, not visibility.', 'Path controls where it is sent, not who can read it.', 'Encoding is not protection; JavaScript could decode it.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Where should a typical web app store a user\'s shopping cart contents and login state?',
      options: ['In a cookie, with the full cart as JSON', 'In hidden form fields on every page', 'In localStorage, sent by JavaScript', 'On the server (HttpSession or database), with only a session ID in an HttpOnly cookie'], answer: 3,
      explanation: 'Keep data server-side and give the browser only an opaque ID. Cookies are size-limited and user-editable; localStorage is readable by any script.',
      whyWrong: ['Cookies are limited to about 4 KB, sent with every request and editable by the user.', 'Hidden fields are editable and only work for form posts.', 'Any XSS script can read localStorage.', ''],
    },
  ],
  keyDefinitions: [
    { term: 'Cookie', meaning: 'Small name=value pair the browser stores at the server\'s request and sends back on matching requests.' },
    { term: 'Session cookie', meaning: 'Cookie without Max-Age/Expires (maxAge -1), removed when the browser closes.' },
    { term: 'Persistent cookie', meaning: 'Cookie with a positive Max-Age or Expires, kept across browser restarts.' },
    { term: 'HttpOnly', meaning: 'Attribute that hides the cookie from JavaScript; limits XSS damage.' },
    { term: 'Secure', meaning: 'Attribute that restricts sending the cookie to HTTPS connections.' },
    { term: 'SameSite', meaning: 'Attribute (Strict, Lax, None) controlling cross-site sending; main browser defence against CSRF.' },
  ],
  importantNotes: [
    'Set-Cookie: one header per cookie with attributes. Cookie: one header with only name=value pairs.',
    'getCookies() can return null.',
    'maxAge: -1 session (default), >0 persistent, 0 delete. Delete with the same name, path and domain.',
    'Servlet 6.0: cookie.setAttribute("SameSite", "Lax") works on Tomcat 10.1/11.',
    'Never put secrets or trusted data in cookies; keep cookies small (~4 KB limit each).',
    'GDPR/ePrivacy: non-essential cookies need user consent.',
  ],
  quickRevision: [
    'new Cookie(name, value) → setMaxAge / setPath / setDomain / setHttpOnly / setSecure / setAttribute("SameSite", ...) → response.addCookie().',
    'Read: request.getCookies() → null check → loop by name. Spring: @CookieValue.',
    'XSS → HttpOnly. Sniffing → Secure + HTTPS. CSRF → SameSite (+ CSRF tokens).',
    'Cookie (browser, 4 KB, auto-sent) vs Session (server, ID only) vs localStorage (browser, ~5 MB, JS only).',
    'Tomcat 11 attribute order: Expires; Max-Age; Domain; Path; Secure; HttpOnly; SameSite.',
  ],
}
