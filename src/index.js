function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(name + "="));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

const PUBLIC_PATHS = new Set(["/login.html", "/login"]);

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/logout") {
      const headers = new Headers();
      headers.append(
        "Set-Cookie",
        "elixir_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
      );
      headers.append("Location", "/login.html");
      return new Response(null, { status: 302, headers });
    }

    if (url.pathname === "/api/verify" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return new Response("Bad request", { status: 400 });
      }

      const code = (body.code || "").trim();
      const validCodes = (env.ACCESS_CODES || "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      if (!code || !validCodes.includes(code)) {
        return new Response("Invalid code", { status: 401 });
      }

      const headers = new Headers();
      headers.append(
        "Set-Cookie",
        `elixir_session=${encodeURIComponent(
          env.SESSION_SECRET
        )}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=2592000`
      );
      return new Response("OK", { status: 200, headers });
    }

    if (!PUBLIC_PATHS.has(url.pathname)) {
      const session = getCookie(request, "elixir_session");
      if (!session || !env.SESSION_SECRET || session !== env.SESSION_SECRET) {
        return Response.redirect(new URL("/login.html", url), 302);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
