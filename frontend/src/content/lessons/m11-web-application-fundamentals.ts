import type { Lesson } from '../types'

export const webApplicationFundamentals: Lesson = {
  slug: 'm11-web-application-fundamentals',
  javaVersion: 'Jakarta EE 10/11 (Servlet 6.x), Tomcat 10.1/11',
  readMinutes: 22,
  kidExplanation:
    'Imagine a restaurant. You sit at a table and look at the menu card. The menu card is the same for everyone: it is printed once and never changes (that is static content). Then you tell the waiter "One dosa, extra crispy, for Asha". The kitchen cooks a fresh plate just for you (that is dynamic content). A web application is that restaurant: your browser is you at the table, the waiter carries your order over the internet, and the kitchen is a Java program running on a server that cooks a fresh answer for every order.',
  simplerExplanation:
    'A website is like a notice board: everybody sees the same paper. A web application is like a ticket counter: you say where you want to go, and the clerk prints a ticket with YOUR name, YOUR seat and YOUR price. Same counter, different answer for each person. Another example: a photo frame shows the same picture to everyone (static), but a mirror shows each person their own face (dynamic). A Java web application is the mirror: it looks at what you sent (your name, your search words) and builds a reply just for you.',
  definition:
    'A web application is a program that runs on a server and is used through a browser (or any HTTP client) over the network. The browser sends an HTTP request to a URL; the server-side code reads the request, does some work (reads a database, applies business rules) and sends back an HTTP response such as an HTML page or JSON data. In Java, server-side code runs inside a servlet container such as Apache Tomcat, using the Jakarta Servlet API (package jakarta.servlet). Frameworks like Spring MVC and Spring Boot are built on top of this API.',
  why: [
    'Nothing to install for users: anyone with a browser and a URL can use the application (net banking, train booking, HR portals).',
    'One central copy of the code and data: fix a bug on the server once and every user gets the fix on their next request.',
    'Dynamic content: each user sees their own orders, balance or search results, built at request time from a database.',
    'It is the foundation of almost every Java job: Spring Boot REST APIs, microservices and admin portals all run as web applications inside a servlet container.',
    'Understanding servlets, URLs and the container explains what Spring Boot does for you behind @RestController and why you see Tomcat in the startup log.',
  ],
  realWorld: {
    title: 'Ordering on a food-delivery app',
    text: 'When you open the restaurant list, the logo images, CSS and JavaScript files are static: the same bytes for every user, often served from a CDN. When you search "biryani near me", the request reaches a Java back end (very often Spring Boot on embedded Tomcat) that reads your location from the request, queries a database and returns JSON with restaurants near YOU. The mobile app or the React front end turns that JSON into the screen you see. Static files plus a dynamic back end working together is a web application.',
  },
  internal: [
    'The user types or clicks a URL such as https://shop.example.com:8443/shop/greet?name=Asha#top. The browser splits it into scheme (https), host (shop.example.com), port (8443), path (/shop/greet), query string (name=Asha) and fragment (top).',
    'The fragment (#top) never leaves the browser; it only tells the browser where to scroll. Everything else goes into the HTTP request.',
    'The request reaches a server program listening on that port. In Java this is a servlet container such as Tomcat. Its connector reads the bytes, builds an HttpServletRequest and an HttpServletResponse object, and takes a worker thread from its pool.',
    'The first part of the path (/shop) selects the web application (the context path, usually the WAR file name). The rest (/greet) is matched against servlet mappings to pick one servlet.',
    'The container calls the servlet\'s service() method, which for a GET calls doGet(req, resp). Your code reads input with req.getParameter("name"), does the work and writes the answer with resp.getWriter().',
    'For static content (images, CSS, plain .html files in the WAR), Tomcat uses its built-in DefaultServlet, which simply copies the file bytes into the response. No business code runs.',
    'When doGet returns, the container finishes the response (status line, headers such as Content-Type, body) and sends it back over the same connection. The browser renders HTML, or JavaScript code reads JSON.',
    'In Spring Boot the same thing happens, but the only servlet you usually have is Spring\'s DispatcherServlet. It receives every request and routes it to your @Controller or @RestController method.',
  ],
  syntax: {
    code: `// 1) Classic style: a servlet class in a WAR deployed to Tomcat
//    (Jakarta EE 9+ uses jakarta.servlet.*, older code used javax.servlet.*)
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.*;
import java.io.IOException;

@WebServlet("/greet")                       // URL pattern inside the app
public class GreetServlet extends HttpServlet {
    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {
        resp.setContentType("text/html;charset=UTF-8");
        resp.getWriter().print("<p>Hello, " + req.getParameter("name") + "</p>");
    }
}

// 2) WAR layout (shop.war -> context path /shop)
// shop.war
//  ├── index.html, css/site.css, img/logo.png   <- static, public
//  ├── META-INF/MANIFEST.MF
//  └── WEB-INF/                                 <- private, never served directly
//       ├── web.xml          (optional deployment descriptor)
//       ├── classes/         (your compiled .class files)
//       └── lib/             (dependency .jar files)

// 3) The same mapping in WEB-INF/web.xml instead of @WebServlet
// <servlet>
//   <servlet-name>greet</servlet-name>
//   <servlet-class>com.example.GreetServlet</servlet-class>
// </servlet>
// <servlet-mapping>
//   <servlet-name>greet</servlet-name>
//   <url-pattern>/greet</url-pattern>
// </servlet-mapping>

// 4) Spring Boot style: no WAR, Tomcat is embedded in the jar
@RestController
class GreetController {
    @GetMapping("/greet")
    String greet(@RequestParam(defaultValue = "Guest") String name) {
        return "Hello, " + name;
    }
}`,
    note: 'The runnable example below registers servlets programmatically with embedded Tomcat only so that the whole thing runs as a single file. In a real WAR you would use @WebServlet or web.xml, and in Spring Boot you would write a @RestController.',
  },
  example: {
    title: 'A tiny embedded-Tomcat web app: one static-looking page and one dynamic page',
    code: `import jakarta.servlet.http.*;
import org.apache.catalina.Context;
import org.apache.catalina.startup.Tomcat;
import java.io.IOException;
import java.net.URI;
import java.net.http.*;

public class WebAppDemo {
    // Same bytes for every visitor: behaves like a static page
    public static class AboutServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            resp.setContentType("text/html;charset=UTF-8");
            resp.getWriter().print("<h1>About JavaMastery</h1>");
        }
    }

    // Built fresh for each request from the query parameter: dynamic
    public static class GreetServlet extends HttpServlet {
        @Override
        protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
            String name = req.getParameter("name");
            if (name == null) name = "Guest";
            resp.setContentType("text/plain;charset=UTF-8");
            resp.getWriter().print("Hello, " + name + "! Your name has " + name.length() + " letters.");
        }
    }

    public static void main(String[] args) throws Exception {
        Tomcat tomcat = new Tomcat();
        tomcat.setBaseDir("target/tomcat");
        tomcat.setPort(0);
        tomcat.getConnector();
        Context ctx = tomcat.addContext("/shop", null);
        Tomcat.addServlet(ctx, "about", new AboutServlet());
        ctx.addServletMappingDecoded("/about", "about");
        Tomcat.addServlet(ctx, "greet", new GreetServlet());
        ctx.addServletMappingDecoded("/greet", "greet");
        tomcat.start();
        String base = "http://localhost:" + tomcat.getConnector().getLocalPort() + "/shop";

        HttpClient client = HttpClient.newHttpClient();
        String[] paths = { "/about", "/about", "/greet?name=Asha", "/greet?name=Ravi", "/greet" };
        for (String path : paths) {
            HttpResponse<String> r = client.send(
                HttpRequest.newBuilder(URI.create(base + path)).build(),
                HttpResponse.BodyHandlers.ofString());
            System.out.println("GET /shop" + path + " -> " + r.statusCode()
                + " [" + r.headers().firstValue("Content-Type").orElse("") + "]");
            System.out.println("   " + r.body());
        }
        tomcat.stop();
        tomcat.destroy();
    }
}`,
    output: `GET /shop/about -> 200 [text/html;charset=UTF-8]
   <h1>About JavaMastery</h1>
GET /shop/about -> 200 [text/html;charset=UTF-8]
   <h1>About JavaMastery</h1>
GET /shop/greet?name=Asha -> 200 [text/plain;charset=UTF-8]
   Hello, Asha! Your name has 4 letters.
GET /shop/greet?name=Ravi -> 200 [text/plain;charset=UTF-8]
   Hello, Ravi! Your name has 4 letters.
GET /shop/greet -> 200 [text/plain;charset=UTF-8]
   Hello, Guest! Your name has 5 letters.`,
    lineByLine: [
      { lines: '1-6', text: 'jakarta.servlet.http gives HttpServlet, HttpServletRequest and HttpServletResponse. org.apache.catalina.startup.Tomcat is embedded Tomcat (the same engine Spring Boot embeds). java.net.http is the JDK HTTP client we use as the "browser".' },
      { lines: '9-16', text: 'AboutServlet always writes the same HTML. It behaves like a static page: two visitors get identical bytes. In a real WAR a truly static about.html would be served by Tomcat\'s DefaultServlet without any Java code.' },
      { lines: '13', text: 'setContentType tells the client what the body is (HTML) and which character encoding it uses. It must be called before writing the body.' },
      { lines: '19-27', text: 'GreetServlet builds its reply at request time. That is dynamic content.' },
      { lines: '22-23', text: 'getParameter reads name from the query string (?name=Asha). It returns null when the parameter is missing, so we fall back to "Guest" instead of crashing with a NullPointerException.' },
      { lines: '25', text: 'The answer depends on the input: a different name gives a different body.' },
      { lines: '30-33', text: 'Create Tomcat, keep its work files under target/tomcat, ask for any free port (0) and create the default HTTP connector.' },
      { lines: '34', text: 'addContext("/shop", null) creates a web application whose context path is /shop, just like deploying shop.war.' },
      { lines: '35-38', text: 'Register both servlets and map them to URL patterns. This is what @WebServlet("/about") or a <servlet-mapping> in web.xml does in a WAR.' },
      { lines: '39-40', text: 'Start the server and build the base URL. The real port number is never printed, so the output is the same on every run.' },
      { lines: '42-51', text: 'The client sends five GET requests: the static page twice, then the dynamic page with different query strings and with no query string at all. For each one it prints the status code, the Content-Type header and the body.' },
      { lines: '52-53', text: 'Stop and destroy Tomcat so the program exits. Tomcat writes its log lines to stderr; the output shown is stdout only.' },
    ],
  },
  execution: [
    'main() starts embedded Tomcat on a free port with one web application at context path /shop containing two servlets.',
    'Request 1: GET /shop/about. Tomcat strips the context path /shop, matches /about to AboutServlet and calls doGet. The servlet writes fixed HTML. Response: 200 with Content-Type text/html;charset=UTF-8.',
    'Request 2: the same URL again returns exactly the same body. Nothing in the reply depends on who asked: static-style content.',
    'Request 3: GET /shop/greet?name=Asha. The container parses the query string, getParameter("name") returns "Asha", and the servlet builds "Hello, Asha! Your name has 4 letters."',
    'Request 4: name=Ravi produces a different greeting from the same code: dynamic content.',
    'Request 5: no query string, so getParameter returns null and the servlet uses "Guest" (5 letters).',
    'Tomcat is stopped and the JVM exits. The whole run takes a second or two.',
  ],
  animation: 'springboot-flow',
  diagram: {
    title: 'From URL to servlet and back',
    ascii: `  https://shop.example.com:8443/shop/greet?name=Asha#top
  └─┬─┘   └──────┬───────┘ └─┬┘└──────┬─┘ └───┬───┘ └┬┘
  scheme       host        port   path      query  fragment (stays in browser)

  BROWSER (front end: HTML/CSS/JS)
     │  GET /shop/greet?name=Asha  HTTP/1.1
     ▼
  ┌─────────────────────── TOMCAT (servlet container) ───────────────────────┐
  │ Connector :8443 ──▶ thread from pool ──▶ Context "/shop" (shop.war)      │
  │                                             │                            │
  │             "/greet"  ──▶ GreetServlet.doGet(req, resp)  (dynamic)       │
  │             "/img/*"  ──▶ DefaultServlet copies file     (static)        │
  └──────────────────────────────────────────────────────────────────────────┘
     │  HTTP/1.1 200   Content-Type: text/html   <p>Hello, Asha</p>
     ▼
  BROWSER renders the page   (or React/Angular reads JSON from a REST API)`,
  },
  mistakes: [
    { mistake: 'Putting JSP files, config files or secrets directly in the WAR root and being surprised they can be downloaded.', fix: 'Anything outside WEB-INF can be requested by URL. Keep private resources under WEB-INF (or in src/main/resources in Spring Boot) where the container never serves them directly.' },
    { mistake: 'Calling req.getParameter("name").length() without checking for null.', fix: 'A missing parameter gives null, the code throws NullPointerException and the user gets a 500 page. Check for null or use a default (Spring: @RequestParam(defaultValue = "Guest")).' },
    { mistake: 'Importing javax.servlet.* in a project that runs on Tomcat 10+ or Spring Boot 3.', fix: 'Since Jakarta EE 9 (Servlet 5.0) the package is jakarta.servlet.*. javax.servlet classes are not found on Tomcat 10+, so either the build fails or the servlet is never loaded. Use jakarta.servlet.* for Tomcat 10.1/11 and Spring Boot 3.' },
    { mistake: 'Thinking the #fragment part of a URL reaches the server.', fix: 'The browser keeps the fragment. Use a query parameter (?tab=reviews) if the server needs the value.' },
    { mistake: 'Calling Tomcat an "application server" in the full Jakarta EE sense.', fix: 'Tomcat (and Jetty) are servlet containers implementing Servlet, JSP, EL and WebSocket. Full platforms such as WildFly, Payara or Open Liberty also provide EJB, JMS, JTA, CDI and more.' },
    { mistake: 'Building HTML by string concatenation with raw user input.', fix: 'That allows cross-site scripting (XSS). Escape output (JSTL c:out, Thymeleaf th:text) or return JSON and let the front end render it safely.' },
  ],
  realTimeUsage: [
    'Spring Boot web applications start an embedded Tomcat by default (spring-boot-starter-web pulls in tomcat-embed-core). The startup log line "Tomcat started on port 8080" is the same Tomcat used in this lesson.',
    'DispatcherServlet is a real jakarta.servlet servlet. Spring Boot registers it on "/" and it routes requests to @GetMapping / @PostMapping methods.',
    'Most new enterprise projects are REST APIs returning JSON (Spring @RestController + Jackson) consumed by React/Angular front ends or mobile apps. Server-rendered HTML (Thymeleaf, older JSP) is still common in admin portals and legacy systems.',
    'Many older banking and insurance systems still deploy WAR files to external Tomcat, WebLogic, WebSphere or JBoss/WildFly servers. Spring Boot can still build a WAR (extend SpringBootServletInitializer) when a company requires it.',
    'Static assets of a Spring Boot app are served from src/main/resources/static; in production they are often moved to Nginx or a CDN, while Nginx also acts as a reverse proxy in front of the Java application.',
  ],
  interview: [
    {
      q: 'What is the difference between a web server and an application server (or servlet container)?',
      a: 'A web server such as Apache httpd or Nginx is excellent at serving static files and acting as a reverse proxy, TLS terminator and load balancer, but it does not run Java code. A servlet container such as Tomcat or Jetty runs Java web components: it manages the servlet lifecycle, maps URLs to servlets, creates request/response objects and handles threads. A full Jakarta EE application server such as WildFly, Payara or Open Liberty adds enterprise services (EJB, JMS, JTA transactions, CDI, JPA) on top. In production it is common to put Nginx in front of Tomcat or a Spring Boot app.',
      followUps: ['Is Tomcat a web server? (It contains an HTTP server and can serve static files, but it is mainly a servlet container.)', 'Why put Nginx in front of Spring Boot?', 'What does Spring Boot use instead of an external server?'],
    },
    {
      q: 'Explain the structure of a WAR file.',
      a: 'A WAR (Web ARchive) is a zip file with a fixed layout. Public resources (HTML, CSS, JS, images, JSPs) sit at the root and can be requested by URL. META-INF holds the manifest. WEB-INF is private: WEB-INF/web.xml is the optional deployment descriptor (mappings, filters, listeners, welcome files, error pages), WEB-INF/classes holds compiled application classes and WEB-INF/lib holds dependency jars. The file name usually becomes the context path, so shop.war is served under /shop. Since Servlet 3.0, annotations like @WebServlet can replace most of web.xml.',
      followUps: ['Why can\'t a browser download WEB-INF/web.xml?', 'What is ROOT.war in Tomcat?', 'WAR vs executable JAR in Spring Boot?'],
    },
    {
      q: 'Why did packages change from javax.servlet to jakarta.servlet?',
      a: 'In 2017 Oracle moved Java EE to the Eclipse Foundation, where it was renamed Jakarta EE. Jakarta EE 8 (2019) kept the javax names, but Oracle kept the rights to the "javax" namespace, so Jakarta EE 9 (2020, Servlet 5.0) renamed every package from javax.* to jakarta.*. Tomcat 10 and later implement jakarta.servlet; Tomcat 9 is the last javax version. Spring Boot 3 / Spring Framework 6 moved to jakarta as well, which is why upgrading from Spring Boot 2 means changing imports.',
      followUps: ['Which Servlet version does Tomcat 10.1 implement? (6.0) And Tomcat 11? (6.1)', 'How do you migrate an old WAR? (change imports, or Tomcat\'s migration tool)'],
    },
    {
      q: 'Server-rendered HTML vs REST API returning JSON: which would you choose?',
      a: 'With server-side rendering (JSP, Thymeleaf) the server builds complete HTML pages; it is simple, SEO friendly and good for internal admin tools. With a REST API the server returns JSON and a separate front end (React, Angular, a mobile app) renders it; this separates teams, lets many clients share one back end and fits microservices. Most new Spring Boot projects expose REST APIs, but both are valid. The servlet container underneath is the same in both cases.',
      followUps: ['What is @RestController vs @Controller?', 'Which HTTP header tells the client the body is JSON?'],
    },
  ],
  mcqs: [
    {
      difficulty: 'BASIC', question: 'In the URL https://shop.example.com:8443/products?id=7#reviews, what is the query string?',
      options: ['/products', 'id=7', 'reviews', '8443'], answer: 1,
      explanation: 'The query string is the part after ? and before #. Here it is id=7, which a servlet reads with getParameter("id").',
      whyWrong: ['/products is the path.', '', 'reviews is the fragment, which stays in the browser.', '8443 is the port.'],
    },
    {
      difficulty: 'BASIC', question: 'Which of these is dynamic content?',
      options: ['The company logo PNG', 'A CSS stylesheet', 'Your account balance page after logging in', 'A downloadable PDF brochure'], answer: 2,
      explanation: 'Dynamic content is generated per request, usually from a database and the current user. The balance page differs for every customer.',
      whyWrong: ['A logo is the same file for everyone: static.', 'A stylesheet is a static file.', '', 'A fixed brochure is a static file.'],
    },
    {
      difficulty: 'BASIC', question: 'Which folder in a WAR file can NOT be requested directly by a browser?',
      options: ['WEB-INF', 'css', 'images', 'The WAR root folder'], answer: 0,
      explanation: 'The container never serves anything under WEB-INF directly. web.xml, classes and lib live there.',
      whyWrong: ['', 'Folders outside WEB-INF are public.', 'Folders outside WEB-INF are public.', 'Files in the root (like index.html) are public.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'The servlet below is mapped to /greet in a web app with context path /shop. The client requests /shop/greet?name=Asha%20K. What does it print?',
      code: `protected void doGet(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
    resp.getWriter().print(req.getContextPath() + "|" + req.getServletPath()
        + "|" + req.getParameter("name"));
}`,
      options: ['/shop/greet|/greet|Asha%20K', '/shop|/greet|Asha K', '|/shop/greet|Asha K', '/shop|/greet|Asha%20K'], answer: 1,
      explanation: 'getContextPath() is the web-app prefix (/shop), getServletPath() is the matched mapping (/greet) and getParameter() returns the decoded value, so %20 becomes a space. (Verified on Tomcat 11.)',
      whyWrong: ['The context path is only /shop, and the parameter is decoded.', '', 'The context path is not empty here; the app is deployed at /shop.', 'getParameter() decodes %20 to a space. Only getQueryString() returns the raw "name=Asha%20K".'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'Which statement about Tomcat is correct?',
      options: ['Tomcat is a full Jakarta EE platform with EJB and JMS', 'Tomcat only serves static files like Nginx', 'Tomcat is a servlet container implementing Servlet, JSP, EL and WebSocket', 'Tomcat can only run Spring applications'], answer: 2,
      explanation: 'Tomcat implements the web specifications (Servlet, Pages/JSP, Expression Language, WebSocket). Full platforms like WildFly add EJB, JMS, JTA and more.',
      whyWrong: ['That describes WildFly, Payara or Open Liberty.', 'Tomcat runs Java code; that is its main job.', '', 'Any servlet-based application runs on Tomcat.'],
    },
    {
      difficulty: 'INTERMEDIATE', question: 'A client calls GET /weather with no query string. What status code does it receive?',
      code: `protected void doGet(HttpServletRequest req, HttpServletResponse resp)
        throws IOException {
    resp.getWriter().print(req.getParameter("city").toUpperCase());
}`,
      options: ['200 with an empty body', '400 Bad Request', '404 Not Found', '500 Internal Server Error'], answer: 3,
      explanation: 'getParameter("city") returns null, so toUpperCase() throws NullPointerException. The exception escapes the servlet and Tomcat answers 500. (Verified on Tomcat 11.)',
      whyWrong: ['The method never finishes normally.', 'The servlet API does not validate parameters for you; 400 is only sent if your code (or Spring) chooses it.', 'The URL is mapped, so the servlet is found.', ''],
    },
    {
      difficulty: 'ADVANCED', question: 'A user opens https://shop.example.com/shop/product?id=5#specs. Which part does the server NOT receive?',
      options: ['/shop/product', 'id=5', '#specs', 'The Host header shop.example.com'], answer: 2,
      explanation: 'The fragment is handled only by the browser (scrolling, or client-side routing). It is never put in the HTTP request.',
      whyWrong: ['The path is in the request line.', 'The query string is in the request line.', '', 'HTTP/1.1 requires the Host header, so the server does receive it.'],
    },
    {
      difficulty: 'ADVANCED', question: 'A Spring Boot 3 application is started with java -jar app.jar. Where does the servlet container come from?',
      options: ['Tomcat is embedded as a library in the jar and started by SpringApplication.run()', 'It must be installed separately and the jar copied into webapps', 'The JDK contains a built-in servlet container', 'Spring replaces servlets completely, so no container is needed'], answer: 0,
      explanation: 'spring-boot-starter-web brings tomcat-embed-core. Spring Boot creates and starts Tomcat in-process and registers DispatcherServlet in it.',
      whyWrong: ['', 'That is the classic WAR deployment, not java -jar.', 'The JDK has no servlet container.', 'Spring MVC runs on top of the Servlet API; DispatcherServlet is a servlet.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'You upgrade from Spring Boot 2.7 to 3.x and the build fails on "import javax.servlet.http.HttpServletRequest". Why?',
      options: ['Spring Boot 3 removed servlet support', 'Spring Boot 3 is based on Jakarta EE 9+, where the package is jakarta.servlet', 'You must add the javax.servlet jar manually', 'HttpServletRequest was renamed to HttpRequest'], answer: 1,
      explanation: 'Jakarta EE 9 renamed javax.* to jakarta.*. Spring Boot 3 (Spring Framework 6, Tomcat 10.1) uses jakarta.servlet, so imports must change.',
      whyWrong: ['Servlet support is still the default web stack.', '', 'Old javax classes would not work with Tomcat 10.1 anyway.', 'The class name is unchanged; only the package changed.'],
    },
    {
      difficulty: 'INTERVIEW', question: 'Why do many production setups put Nginx in front of a Spring Boot application?',
      options: ['Spring Boot cannot accept HTTP requests on its own', 'Nginx compiles the Java code faster', 'Nginx handles TLS, static files, load balancing and reverse proxying efficiently, while Java handles dynamic requests', 'Nginx replaces the need for a database'], answer: 2,
      explanation: 'Nginx is a fast web server and reverse proxy. Embedded Tomcat can serve HTTP on its own, but Nginx is commonly used for TLS termination, caching, static files and spreading load across several instances.',
      whyWrong: ['Embedded Tomcat serves HTTP fine; Nginx is an optional layer.', 'Nginx does not run or compile Java.', '', 'Nginx has nothing to do with data storage.'],
    },
  ],
  keyDefinitions: [
    { term: 'Web application', meaning: 'Server-side program used through HTTP, typically from a browser or another client.' },
    { term: 'Static content', meaning: 'Files sent unchanged to every user (HTML files, CSS, JS, images).' },
    { term: 'Dynamic content', meaning: 'A response generated at request time, often from user input and a database.' },
    { term: 'URL', meaning: 'scheme://host:port/path?query#fragment. The fragment stays in the browser.' },
    { term: 'Servlet container', meaning: 'Runtime (Tomcat, Jetty) that manages servlets, maps URLs and handles request/response objects and threads.' },
    { term: 'Context path', meaning: 'The URL prefix of a web application, e.g. /shop for shop.war. Empty for ROOT and Spring Boot by default.' },
    { term: 'WAR', meaning: 'Web ARchive: a zip with public resources plus a private WEB-INF (web.xml, classes, lib).' },
    { term: 'Jakarta EE', meaning: 'The Eclipse Foundation successor of Java EE. Since Jakarta EE 9 the packages are jakarta.*.' },
  ],
  importantNotes: [
    'Tomcat 10.1 implements Servlet 6.0 (Jakarta EE 10); Tomcat 11 implements Servlet 6.1 (Jakarta EE 11). Both use jakarta.servlet.*. Tomcat 9 is the last javax.servlet version.',
    'Default ports: HTTP 80, HTTPS 443. Tomcat and Spring Boot listen on 8080 by default.',
    'getParameter() returns null for a missing parameter and decodes %20 and + into spaces.',
    'Everything under WEB-INF is private; everything else in a WAR can be requested by URL.',
    'Spring Boot does not replace servlets: DispatcherServlet runs inside embedded Tomcat.',
  ],
  quickRevision: [
    'Browser (front end) → HTTP request → servlet container → servlet (back end) → HTTP response.',
    'Static = same file for all; dynamic = built per request.',
    'Web server (Nginx/httpd) vs servlet container (Tomcat/Jetty) vs full app server (WildFly/Payara).',
    'WAR = public files + WEB-INF/{web.xml, classes, lib}.',
    'Servlets/JSP → Spring MVC (DispatcherServlet) → Spring Boot (embedded Tomcat, java -jar).',
    'REST APIs return JSON; server-side rendering returns HTML.',
  ],
}
