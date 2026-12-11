// Edge Function `insights`: market comparables for a public GitHub repo.
// GET ?owner=&repo=  → { insights } | { error: { code, message, retryable } }
// Public repos only. Revenue figures are labeled "publico" or "estimado" — never presented as verified.
import { createClient } from "jsr:@supabase/supabase-js@2";

const OWNER_RE = /^[A-Za-z0-9](?:-?[A-Za-z0-9]){0,38}$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}$/;
const CLIENT_LIMIT = 10; // por cliente cada 10 min
const GLOBAL_LIMIT = 300; // por hora en total
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const json = (body: unknown, status = 200, cache = "no-store") =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": cache } });
const fail = (code: string, message: string, status: number, retryable: boolean) => json({ error: { code, message, retryable } }, status);

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["categoria", "mercado", "modelos", "comparables", "oportunidad", "confianza"],
  properties: {
    categoria: { type: "string" },
    mercado: { type: "string" },
    modelos: { type: "array", items: { type: "string" } },
    comparables: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["nombre", "dominio", "que_hace", "ingresos", "tipo_cifra", "modelo"],
        properties: {
          nombre: { type: "string" },
          dominio: { type: "string" },
          que_hace: { type: "string" },
          ingresos: { type: "string" },
          tipo_cifra: { type: "string", enum: ["publico", "estimado"] },
          modelo: { type: "string" },
        },
      },
    },
    oportunidad: { type: "string" },
    confianza: { type: "string", enum: ["alta", "media", "baja"] },
  },
};

const SYSTEM = `Eres analista de mercado de Remindev. Recibes un repo de GitHub y explicas, en español, qué productos comerciales reales ya monetizan una idea similar.
Reglas:
- Da 3 o 4 comparables que existan de verdad y sean conocidos. Si no estás seguro de que exista, no lo incluyas.
- "dominio": solo el dominio principal (ej. "linear.app"), sin rutas. Vacío si no lo sabes.
- "ingresos": cifra anual o mensual con moneda (ej. "~US$10M ARR"). Usa tipo_cifra "publico" solo si la empresa o el fundador la reportó públicamente; en otro caso "estimado" y da un rango.
- "modelos": 2 a 4 formas concretas de monetizar ESTE repo.
- "oportunidad": 1-2 frases sobre el hueco que este repo podría ocupar.
- "mercado": 1 frase con el tamaño o tendencia del mercado, sin inventar precisión.
- confianza "baja" si el repo es demasiado genérico o es un ejercicio.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return fail("metodo_no_permitido", "Usa GET.", 405, false);
  const url = new URL(req.url);
  const owner = url.searchParams.get("owner")?.trim() ?? "";
  const repo = url.searchParams.get("repo")?.trim() ?? "";
  if (!OWNER_RE.test(owner) || !REPO_RE.test(repo)) return fail("entrada_invalida", "Usuario o repo no válido.", 400, false);

  const key = Deno.env.get("OPENAI_API_KEY") || Deno.env.get("API_KEY_OPENAI");
  if (!key) return fail("config_incompleta", "El servicio no está configurado.", 503, false);

  try {
    const ghHeaders: Record<string, string> = { Accept: "application/vnd.github+json", "User-Agent": "Remindev" };
    const token = Deno.env.get("GITHUB_TOKEN");
    if (token) ghHeaders.Authorization = `Bearer ${token}`;
    const ghRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: ghHeaders, signal: AbortSignal.timeout(6000) });
    if (ghRes.status === 404) return fail("repo_no_encontrado", "No encontramos ese repositorio público.", 404, false);
    if (!ghRes.ok) return fail("github_no_disponible", "GitHub no respondió.", 502, true);
    const meta = await ghRes.json();
    if (meta.private) return fail("repo_privado", "Solo analizamos repos públicos.", 403, false);

    const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "desconocido";
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const clientKey = "insights:" + [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const tenMin = new Date(Date.now() - 600_000).toISOString();
    const hour = new Date(Date.now() - 3_600_000).toISOString();
    const [mine, all] = await Promise.all([
      admin.from("revive_requests").select("*", { count: "exact", head: true }).eq("client_key", clientKey).gte("created_at", tenMin),
      admin.from("revive_requests").select("*", { count: "exact", head: true }).like("client_key", "insights:%").gte("created_at", hour),
    ]);
    if ((mine.count ?? 0) >= CLIENT_LIMIT || (all.count ?? 0) >= GLOBAL_LIMIT) return fail("limite_alcanzado", "Demasiadas consultas. Intenta en unos minutos.", 429, true);
    await admin.from("revive_requests").insert({ client_key: clientKey });

    const evidence = {
      repo: meta.full_name, descripcion: meta.description, lenguaje: meta.language, temas: meta.topics ?? [],
      estrellas: meta.stargazers_count, homepage: meta.homepage,
    };
    const ai = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(18000),
      body: JSON.stringify({
        model: Deno.env.get("OPENAI_MODEL") || "gpt-4o-mini",
        temperature: 0.3,
        messages: [{ role: "system", content: SYSTEM }, { role: "user", content: JSON.stringify(evidence) }],
        response_format: { type: "json_schema", json_schema: { name: "insights", strict: true, schema: SCHEMA } },
      }),
    });
    if (!ai.ok) return fail("ia_no_disponible", "La IA no respondió. Intenta de nuevo.", 502, true);
    const data = await ai.json();
    const insights = JSON.parse(data.choices?.[0]?.message?.content ?? "null");
    if (!insights) return fail("ia_no_disponible", "La IA no devolvió un resultado.", 502, true);
    insights.comparables = (insights.comparables ?? []).map((c: Record<string, string>) => ({
      ...c, dominio: /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(c.dominio ?? "") ? c.dominio.toLowerCase() : "",
    }));
    return json({ insights, generado: new Date().toISOString() }, 200, "public, max-age=3600, s-maxage=86400");
  } catch (_e) {
    return fail("error_interno", "No pudimos generar los insights.", 500, true);
  }
});
