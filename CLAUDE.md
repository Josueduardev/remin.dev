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

## Tus fases

1. **Contrato.** Verifica acceso de lectura a `remindev` y acuerda con Codex el esquema de repos, el JSON de `revive` y los estados de error.
2. **Identidad y permisos.** Prepara Supabase Auth con GitHub y la ruta de una GitHub App con permisos de lectura sobre los repos elegidos. Conserva la búsqueda pública anónima. El servidor verifica permisos antes de leer un repo privado.
3. **Análisis.** Implementa `revive`, evidencia acotada, persistencia y RLS. Prueba un caso público y comprueba el aislamiento con dos cuentas antes de habilitar análisis privados. No publiques evidencia privada en caché compartida ni en Realtime.
4. **Entrega a Codex.** Entrega un resultado con contexto, evidencia y siguiente paso copiable para distintos agentes de código. Documenta cómo verificar el recorrido con una consulta o llamada real. Codex conecta las pantallas, despliega y gestiona los commits.

Si hay diferencias, sigue `AGENTS.md` y las instrucciones más recientes del usuario.
