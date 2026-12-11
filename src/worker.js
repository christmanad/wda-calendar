// Western Dance Association calendar — stores the calendar in Cloudflare KV.
// Anyone may read it; saving needs the EDIT_PASSCODE secret set in Cloudflare.
const KEY = "calendar";

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function passOk(request, env) {
  const given = request.headers.get("X-Passcode") || "";
  const want = env.EDIT_PASSCODE || "";
  if (!want || given.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= given.charCodeAt(i) ^ want.charCodeAt(i);
  return diff === 0;
}

const slow = () => new Promise((r) => setTimeout(r, 800)); // slows passcode guessing

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/check" && request.method === "POST") {
      if (passOk(request, env)) return json({ ok: true });
      await slow();
      return json({ ok: false }, 401);
    }

    if (url.pathname === "/api/data") {
      const stored = JSON.parse((await env.CALENDAR.get(KEY)) || '{"version":0,"data":null}');

      if (request.method === "GET") return json(stored);

      if (request.method === "PUT") {
        if (!passOk(request, env)) { await slow(); return json({ error: "passcode" }, 401); }
        const text = await request.text();
        if (text.length > 2_000_000) return json({ error: "too large" }, 413);
        let body;
        try { body = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }
        if (!body || !body.data || !Array.isArray(body.data.events)) return json({ error: "bad data" }, 400);
        if (body.version !== stored.version) return json({ error: "conflict", ...stored }, 409);

        const next = { version: stored.version + 1, saved: new Date().toISOString(), data: body.data };
        await env.CALENDAR.put(KEY, JSON.stringify(next));
        // keep one automatic backup per day for 90 days
        const day = next.saved.slice(0, 10);
        await env.CALENDAR.put(`backup-${day}`, JSON.stringify(next), { expirationTtl: 60 * 60 * 24 * 90 });
        return json({ version: next.version });
      }
      return json({ error: "method" }, 405);
    }

    return env.ASSETS.fetch(request);
  },
};
