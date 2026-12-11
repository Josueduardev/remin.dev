# Remindev

**Vuelve a tus proyectos olvidados.** Remindev revisa tus repos de GitHub, te dice en qué ibas y cuál es el siguiente paso. También te muestra quién ya gana dinero con una idea parecida.

**Demo:** https://remin-dev-zlmi.vercel.app

> _English:_ Remindev turns your abandoned GitHub repos into a concrete next step. It reads the repo's evidence (commits, issues, README, manifest), uses AI to explain where you left off and what to do today, and exports a prompt for Codex, Claude Code or Cursor. Each project page also shows similar open-source repos to follow and AI-estimated market comparables.

## Qué hace

1. **Tus repos ordenados por actividad.** Entras con GitHub y ves cuáles están activos, en pausa (14 a 60 días) o abandonados (más de 60).
2. **El paso de hoy con evidencia.** La IA lee commits, issues, README y manifest. Te devuelve en qué ibas, qué falta, un paso de menos de 2 horas y criterios de éxito.
3. **Un prompt listo para tu agente.** Lo copias a Codex, Claude Code, Cursor u otro agente, o descargas el contexto en Markdown.
4. **Insights por proyecto.** Productos comerciales con una idea similar y cuánto facturan (cada cifra se marca como _pública_ o _estimada_). También repos similares de GitHub para seguir.

Sin cuenta también funciona: buscas cualquier usuario público de GitHub.

## Cómo usa Supabase

| Pieza | Uso |
| --- | --- |
| **Auth (GitHub)** | Login con `scope=user:email`, el mínimo. No se usa `provider_token` y no se autoriza con `user_metadata`. |
| **Postgres + RLS** | Tabla `revivals`: los análisis públicos los lee cualquiera; los privados, solo su dueño (`auth.uid()`). `anon` y `authenticated` no pueden escribir. |
| **Edge Function `revive`** | Valida `owner/repo`, lee la evidencia en GitHub, llama a OpenAI con salida JSON estricta, guarda el resultado y lo cachea 1 hora. Límite de 5 por cliente cada 10 min y 300 por hora en total. |
| **Edge Function `insights`** | Genera comparables de mercado para un repo público, con su propio límite de uso. |
| **Secrets** | `OPENAI_API_KEY` y `GITHUB_TOKEN` viven solo en las Edge Functions, nunca en el cliente. |

Contrato completo (entradas, salidas y errores): [supabase/CONTRATO.md](supabase/CONTRATO.md). Migraciones: [supabase/migrations](supabase/migrations).

## Stack

Next.js 16 (App Router) en Vercel · Supabase (Auth, Postgres, RLS, Edge Functions) · GitHub REST API · OpenAI con salida estructurada.

## Correr en local

```bash
npm install
cp .env.example .env.local   # NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

Las Edge Functions están en `supabase/functions/` y sus secretos se configuran en Supabase, no en `.env`.

Hecho en **Supabase Builder Day**.
