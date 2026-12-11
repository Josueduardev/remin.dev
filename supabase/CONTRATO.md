# Contrato backend ↔ interfaz

Proyecto Supabase: `remindev` (ref `vempfzwehwqqmvfosnxl`).

## Variables de entorno (solo nombres)

| Dónde | Variable | Uso |
| --- | --- | --- |
| Navegador / Next | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto |
| Navegador / Next | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave publicable (`sb_publishable_…`) |
| Next (servidor) | `GITHUB_TOKEN` | Opcional, solo lectura pública |
| Secreto Edge Function | `OPENAI_API_KEY` | Obligatorio para `revive` |
| Secreto Edge Function | `GITHUB_TOKEN` | Opcional, sube el límite de GitHub |
| Secreto Edge Function | `OPENAI_MODEL` | Opcional, por defecto `gpt-4o-mini` |

`SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` los inyecta Supabase en la función; nunca van al cliente.

## Repositorios (ya en `app/repositories.ts`)

Propios, públicos, sin forks, no archivados, `size > 0`. Actividad por días completos desde `pushed_at`: `< 14` activo, `14–60` en pausa, `> 60` abandonado, sin fecha → desconocido. Despliegue: `homepage` si es `http(s)`, estado `sin_verificar` (no se consultan URLs declaradas por el repo).

## Tabla `public.revivals`

`id uuid`, `user_id uuid | null`, `visibility 'public' | 'private'`, `gh_user`, `repo`, `days_dead int | null`, `deploy_url | null`, `deploy_status 'en_linea' | 'caido' | 'sin_verificar'`, `result jsonb` (ver abajo), `epitaph`, `created_at`.

- `public`: `user_id` es null, caché compartida, legible por `anon`. El muro solo usa estas.
- `private`: tiene `user_id`, solo la lee su dueño autenticado (RLS).
- Nadie escribe desde el cliente; solo la función con `service_role`.

Lectura desde la interfaz para `/r/[id]`:

```ts
supabase.from("revivals").select("*").eq("id", id).maybeSingle()
```

## Edge Function `revive`

`POST {SUPABASE_URL}/functions/v1/revive`

Cabeceras: `Content-Type: application/json`, `apikey: <publishable>`. Para análisis privados añadir `Authorization: Bearer <access_token de la sesión>`.

Entrada:

```json
{ "owner": "octocat", "repo": "hello-world", "visibility": "public" }
```

`visibility` es opcional (`public` por defecto). `private` exige sesión; guarda el análisis solo para esa cuenta. Por ahora solo se analizan repos **públicos**; los repos privados llegarán con la GitHub App.

Salida 200: la fila completa de `revivals` más `cached: boolean`.

```json
{
  "id": "uuid", "visibility": "public", "gh_user": "octocat", "repo": "hello-world",
  "days_dead": 120, "deploy_url": null, "deploy_status": "sin_verificar",
  "epitaph": "…", "created_at": "…", "cached": false,
  "result": {
    "stack": ["Next.js", "TypeScript"],
    "en_que_ibas": "…",
    "que_falta": ["…"],
    "paso_de_hoy": "…",
    "criterios_exito": ["…"],
    "evidencia": ["README: …", "Commit 2026-10-01: …"],
    "confianza": "alta | media | baja",
    "prompt_para_ia": "Prompt portable para Codex, Claude Code, Cursor u otro agente",
    "epitafio": "…"
  }
}
```

Errores: `{ "error": { "code", "message", "retryable" } }`

| HTTP | code | retryable |
| --- | --- | --- |
| 400 | `entrada_invalida` | no |
| 401 | `sesion_requerida` | no |
| 403 | `repo_privado` | no |
| 404 | `repo_no_encontrado` | no |
| 429 | `limite_excedido` | sí |
| 502 | `github_error` / `ia_error` | sí |
| 504 | `tiempo_agotado` | sí |
| 500 | `config_incompleta` / `error_interno` | no / sí |

Límites: caché de 1 h por repo (pública) o por usuario y repo (privada). Sin caché: 5 análisis cada 10 min por cliente y 300 por hora en total. Tiempo máximo de 20 s para GitHub y OpenAI.

## Auth GitHub

Proveedor GitHub de Supabase Auth, solo identidad, sin `scopes` extra (sin `repo`). No se usa `provider_token` ni `user_metadata` para autorizar. Los repos privados requieren una GitHub App de solo lectura con repos elegidos (fase posterior).

Piezas listas:

| Archivo | Uso |
| --- | --- |
| `lib/supabase/client.ts` | `createClient()` y `signInWithGitHub(next)` en componentes `"use client"` |
| `lib/supabase/server.ts` | `createClient()` y `getUser()` en Server Components y Route Handlers |
| `proxy.ts` + `lib/supabase/proxy.ts` | Refresca la sesión; los visitantes anónimos no llaman a Auth |
| `app/auth/callback/route.ts` | Canjea el código y redirige a `next` (solo rutas internas); si falla, `/?error=login` |
| `app/auth/signout/route.ts` | `<form action="/auth/signout" method="post">` |

Análisis privado desde el cliente:

```ts
const { data } = await createClient().auth.getSession();
await revive({ owner, repo, visibility: "private" }, data.session?.access_token);
```

Mis análisis (RLS devuelve los públicos y los privados propios):

```ts
supabase.from("revivals").select("id, gh_user, repo, epitaph, created_at").eq("user_id", user.id)
```

Configuración en el dashboard (la hace el usuario):

1. GitHub → OAuth App con callback `https://vempfzwehwqqmvfosnxl.supabase.co/auth/v1/callback`.
2. Supabase → Authentication → Providers → GitHub: Client ID y Client Secret.
3. Supabase → Authentication → URL Configuration: Site URL de Vercel y Redirect URLs `http://localhost:3000/**` y `https://<vercel>/**`.

## Verificación

```sql
select id, visibility, gh_user, repo, deploy_status, created_at from public.revivals order by created_at desc limit 5;
```

## Edge Function `insights`

- `GET /functions/v1/insights?owner=&repo=` con header `apikey` (clave publicable). Sin login; solo repos públicos.
- Respuesta: `{ insights: { categoria, mercado, modelos[], comparables[{ nombre, dominio, que_hace, ingresos, tipo_cifra: "publico"|"estimado", modelo }], oportunidad, confianza }, generado }`.
- Errores: `{ error: { code, message, retryable } }` con `entrada_invalida`, `repo_no_encontrado`, `repo_privado`, `limite_alcanzado`, `ia_no_disponible`, `config_incompleta`, `error_interno`.
- Límite: 10 consultas por IP cada 10 min y 300 por hora en total (tabla `revive_requests`, prefijo `insights:`). La página `/p/{owner}/{repo}` la cachea 24 h.
- Las cifras de ingresos las genera la IA: `publico` = reportada públicamente; `estimado` = rango aproximado. La UI siempre lo indica.
