// Netlify Edge Function: only approved email addresses can open the site.
// A visitor enters their email; if it is on the allowlist they are emailed an
// 8-digit code (sent with Brevo's free API) and signed in once they enter it.
//
// Environment variables (set in Netlify, never in this repo):
//   ALLOWED_EMAILS  comma-separated emails, e.g. "a@botree.ai, b@gmail.com"
//   SESSION_SECRET  long random string used to sign codes and the login cookie
//   BREVO_API_KEY   API key from Brevo (SMTP & API -> API keys)
//   SENDER_EMAIL    the sender address you verified in Brevo
// If any is missing, nobody gets in (fails closed).
//
// Routes handled here:
//   POST /__auth/send    {email}  -> emails a code, sets a short-lived challenge cookie
//   POST /__auth/verify  {code}   -> checks the code, sets the session cookie
//   GET  /__auth/logout           -> clears the session cookie

declare const Netlify: { env: { get(name: string): string | undefined } };

const SESSION_COOKIE = "jm_session";
const CHALLENGE_COOKIE = "jm_otp";
const SESSION_SECONDS = 7 * 24 * 60 * 60; // stay signed in for 7 days
const CODE_SECONDS = 10 * 60; // a code is valid for 10 minutes
const CODE_DIGITS = 8; // 8 digits keeps guessing impractical without server-side state

const env = (name: string) => (Netlify.env.get(name) ?? "").trim();

function allowedEmails(): Set<string> {
  return new Set(
    env("ALLOWED_EMAILS")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean),
  );
}

// ---------- signing helpers ----------

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);

function b64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64url(s: string): string {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  return new TextDecoder().decode(Uint8Array.from(atob(pad), (c) => c.charCodeAt(0)));
}

async function hmac(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(env("SESSION_SECRET")),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(data))));
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function getCookie(request: Request, name: string): string | null {
  const found = (request.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return found ? found.slice(name.length + 1) : null;
}

function cookie(name: string, value: string, maxAge: number, path = "/"): string {
  return `${name}=${value}; Path=${path}; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

/** Token = base64url(email|expiry) + "." + HMAC(purpose|payload|extra). */
async function makeToken(purpose: string, email: string, ttl: number, extra = ""): Promise<string> {
  const payload = b64url(enc.encode(`${email}|${now() + ttl}`));
  return `${payload}.${await hmac(`${purpose}|${payload}|${extra}`)}`;
}

/** Returns the email inside a valid, unexpired token, or null. */
async function readToken(purpose: string, token: string | null, extra = ""): Promise<string | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, await hmac(`${purpose}|${payload}|${extra}`))) return null;
  try {
    const [email, exp] = fromB64url(payload).split("|");
    return email && Number(exp) >= now() ? email : null;
  } catch {
    return null;
  }
}

// ---------- email ----------

function newCode(): string {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 10 ** CODE_DIGITS;
  return String(n).padStart(CODE_DIGITS, "0");
}

async function sendCode(email: string, code: string): Promise<boolean> {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env("BREVO_API_KEY"), "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: "Java Mastery", email: env("SENDER_EMAIL") },
      to: [{ email }],
      subject: `Your Java Mastery sign-in code: ${code}`,
      textContent: `Your sign-in code is ${code}\n\nIt expires in 10 minutes. If you didn't ask for it, ignore this email.`,
      htmlContent: `<p>Your Java Mastery sign-in code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:4px">${code}</p><p>It expires in 10 minutes. If you didn't ask for it, ignore this email.</p>`,
    }),
  });
  return res.ok;
}

// ---------- pages ----------

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function page(body: string, status: number): Response {
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Java Mastery – Sign in</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0}
  .card{background:#1e293b;padding:2.5rem;border-radius:16px;text-align:center;width:min(380px,90vw);box-shadow:0 10px 40px #0006}
  h1{margin:0 0 .5rem;font-size:1.5rem} p{color:#94a3b8;line-height:1.5} a{color:#60a5fa}
  input{width:100%;box-sizing:border-box;padding:.75rem;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#e2e8f0;font-size:1rem;margin:.5rem 0}
  button{width:100%;padding:.75rem;border:0;border-radius:8px;background:#2563eb;color:#fff;font-size:1rem;cursor:pointer}
  button:disabled{opacity:.6;cursor:wait} #msg{min-height:1.2em} .err{color:#f87171} [hidden]{display:none}
</style></head><body><div class="card">${body}</div></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

function loginPage(): Response {
  return page(
    `<h1>Java Mastery</h1>
<p id="intro">This site is private. Enter your approved email to get a sign-in code.</p>
<form id="f1"><input id="email" type="email" placeholder="you@example.com" required autocomplete="email"><button>Send code</button></form>
<form id="f2" hidden><input id="code" inputmode="numeric" placeholder="${CODE_DIGITS}-digit code" required autocomplete="one-time-code"><button>Sign in</button>
<p><a href="#" id="back">Use a different email</a></p></form>
<p id="msg"></p>
<script>
const $=id=>document.getElementById(id), msg=(t,err)=>{$("msg").textContent=t;$("msg").className=err?"err":"";};
async function post(url,data,btn){btn.disabled=true;try{const r=await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(data)});return [r.ok,await r.text()];}catch{return [false,"Network error, please try again."];}finally{btn.disabled=false;}}
$("f1").onsubmit=async e=>{e.preventDefault();msg("Sending…");const [ok,t]=await post("/__auth/send",{email:$("email").value},e.submitter);
  if(ok){$("f1").hidden=true;$("f2").hidden=false;$("intro").textContent="We emailed a code to "+$("email").value+". Check spam if you don't see it.";msg("");$("code").focus();}else msg(t,true);};
$("f2").onsubmit=async e=>{e.preventDefault();const [ok,t]=await post("/__auth/verify",{code:$("code").value.trim()},e.submitter);ok?location.reload():msg(t,true);};
$("back").onclick=e=>{e.preventDefault();$("f2").hidden=true;$("f1").hidden=false;msg("");};
</script>`,
    401,
  );
}

function deniedPage(email: string): Response {
  return page(
    `<h1>No access</h1><p><b>${esc(email)}</b> is no longer on the list of approved users.</p>
<p><a href="/__auth/logout">Sign in with a different email</a></p>`,
    403,
  );
}

const text = (body: string, status: number, headers: Record<string, string> = {}) =>
  new Response(body, { status, headers: { "cache-control": "no-store", ...headers } });

async function readJson(request: Request): Promise<Record<string, unknown>> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

// ---------- entry point ----------

export default async (request: Request, context: { next: () => Promise<Response> }) => {
  if (!env("SESSION_SECRET") || !env("BREVO_API_KEY") || !env("SENDER_EMAIL") || allowedEmails().size === 0) {
    return text("Site login is not configured.", 503);
  }
  const { pathname } = new URL(request.url);

  if (pathname === "/__auth/logout") {
    return text("", 302, { location: "/", "set-cookie": cookie(SESSION_COOKIE, "", 0) });
  }

  if (pathname === "/__auth/send" || pathname === "/__auth/verify") {
    if (request.method !== "POST") return text("Method not allowed", 405);
    const body = await readJson(request);

    if (pathname === "/__auth/send") {
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!allowedEmails().has(email)) return text(`${email || "That email"} is not on the list of approved users.`, 403);
      const code = newCode();
      if (!(await sendCode(email, code))) return text("Could not send the email. Please try again later.", 502);
      return text("sent", 200, {
        "set-cookie": cookie(CHALLENGE_COOKIE, await makeToken("otp", email, CODE_SECONDS, code), CODE_SECONDS, "/__auth"),
      });
    }

    const code = String(body.code ?? "").replace(/\D/g, "");
    const email = await readToken("otp", getCookie(request, CHALLENGE_COOKIE), code);
    if (!email) return text("Wrong or expired code. Check the email, or go back and request a new one.", 401);
    if (!allowedEmails().has(email)) return text(`${email} is not on the list of approved users.`, 403);
    const headers = new Headers({ "cache-control": "no-store" });
    headers.append("set-cookie", cookie(SESSION_COOKIE, await makeToken("session", email, SESSION_SECONDS), SESSION_SECONDS));
    headers.append("set-cookie", cookie(CHALLENGE_COOKIE, "", 0, "/__auth"));
    return new Response("ok", { headers });
  }

  const email = await readToken("session", getCookie(request, SESSION_COOKIE));
  if (!email) return loginPage();
  // Checked on every request, so removing an email locks that person out after the next deploy.
  if (!allowedEmails().has(email)) return deniedPage(email);
  return context.next();
};

export const config = { path: "/*" };
