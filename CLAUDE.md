# Claude en Remindev

Lee [AGENTS.md](AGENTS.md) y [reglas.md](reglas.md) antes de trabajar. Estamos en los 90 minutos de Supabase Builder Day, de **5:45 a 7:15 p. m.** El único repositorio se crea en `C:\Users\EQUIPO\Desktop\startups\remindev`; no hagas otro repo, clon ni worktree.

## Tu papel

Lidera Supabase: esquema, migraciones, RLS, Edge Function `revive`, acceso seguro a GitHub y OpenAI desde servidor, y módulos de servidor en `lib/`. Codex lidera `app/`, `components/`, integración visual y Vercel. Son responsabilidades, no bloqueos: si trabajas solo, completa cualquier parte indispensable para que funcione el flujo principal.

## Contrato con Codex

- Revisa `git status` y los archivos antes de editar. No sobrescribas trabajo simultáneo de Codex.
- Comunica nombres de variables de entorno (nunca valores), SQL/migración, endpoint, entrada, salida y errores de `revive` antes de que Codex conecte pantallas.
- Tu acceso propio a Supabase aún no está verificado. Antes de operar sobre el proyecto `remindev`, prueba una consulta de lectura; si falla, entrega el SQL y el contrato a Codex para que los ejecute y verifique con su acceso ya comprobado.
- Verifica cada cambio de base de datos con una consulta o llamada real, directamente si tienes acceso o con Codex si no lo tienes.
- **Codex es el único responsable de Git:** entrégale tus cambios y una descripción breve; no hagas commit ni push en paralelo. Solo asume Git si el usuario te lo delega explícitamente. Los commits deben ser atómicos, con asunto semántico corto de una línea (`feat: ...`, `fix: ...`, `docs: ...`), sin cuerpo largo, sin `Co-authored-by` ni trailers de agentes.
- Mantén secretos fuera del cliente y de Git. Usa RLS, valida `owner` y `repo`, y limita el uso de la función pública.

Prioridad: usuario de GitHub sin login → repos reales → análisis persistido → resultado visible → despliegue. Login y muro Realtime quedan para después. Si hay diferencias, sigue `AGENTS.md` y las instrucciones más recientes del usuario.
