# Remindev — instrucciones del proyecto

## Misión y reglas del evento

Construir durante Supabase Builder Day una app que recupere proyectos públicos de GitHub: clasifica repositorios por actividad, comprueba su despliegue y propone con IA un siguiente paso concreto. Prioridad: flujo principal funcional en móvil y URL pública de Vercel. Consulta [reglas.md](reglas.md). El usuario confirmó que la construcción es de **5:45 a 7:15 p. m.** en San Salvador.

## Un solo repositorio

- Trabajar solo en `C:\Users\EQUIPO\Desktop\startups\remindev`. Inicializar y publicar **un único repositorio Git público desde esta carpeta**. No crear otro repositorio, clon ni worktree.
- Este archivo es la fuente de verdad del proyecto; `CLAUDE.md` solo detalla el papel de Claude. Prevalecen las instrucciones recientes del usuario.
- Revisar archivos y `git status` antes de editar. No sobrescribir cambios simultáneos. Acordar contratos compartidos antes de integrar.
- Mantener un historial de commits atómicos y subirlos con frecuencia según la sección «Commits y publicación». Nunca incluir `.env`, claves, tokens ni `.vercel/` en Git.

## Roles

- **Usuario:** decide alcance y momento de envío; completa check-in y accesos personales.
- **Codex:** integra el producto, construye `app/` y `components/`, comprueba la experiencia móvil y despliega en Vercel. Tiene acceso a Supabase **verificado**: pudo consultar el proyecto `remindev` y ejecutar consultas de lectura. Es el responsable único de revisar, crear y subir los commits de este repositorio.
- **Claude:** implementa `supabase/`, migraciones, RLS, Edge Function `revive` y módulos de servidor en `lib/`; entrega contratos de datos claros para las pantallas. Su acceso propio a Supabase **no está verificado**: antes de depender de él debe probar una consulta de lectura al proyecto correcto. Si no tiene acceso, Codex ejecuta y verifica los cambios de Supabase.
- Las áreas indican responsabilidad, no exclusividad. Si trabaja un solo agente, completa el siguiente paso necesario de extremo a extremo. Si ambos trabajan a la vez, no editar el mismo archivo simultáneamente. Usar este mismo repo y coordinar nombres de variables, esquema y respuestas.

## Commits y publicación

- **Codex es el integrador de Git:** Claude entrega sus cambios y un resumen verificable; Codex revisa el diff, prepara únicamente los archivos de esa unidad de trabajo, crea el commit y hace push al único remoto cuando exista. Claude no crea commits ni hace push en paralelo. Si Codex no está disponible, el usuario puede delegar explícitamente esa responsabilidad a Claude.
- Cada commit representa **un solo cambio coherente** que pueda entenderse y, en lo posible, revertirse por separado. No mezclar documentación, interfaz, base de datos y correcciones independientes en un commit grande. Tampoco fragmentar un cambio inseparable en commits que rompan el build.
- Mensaje de **una sola línea**, breve y semántico, sin descripción extensa ni cuerpo: `feat: list public repositories`, `fix: handle missing README`, `docs: clarify agent roles`. Usar `feat`, `fix`, `docs`, `refactor` o `chore` según el cambio.
- No añadir `Co-authored-by`, firmas de agentes ni trailers de coautoría, ni al mensaje ni por herramientas automáticas. Antes de confirmar, revisar `git diff --cached` y comprobar que no hay secretos; después verificar `git status` y el resultado del commit.
- Hacer push frecuente para que el historial demuestre el trabajo durante el evento. Si no hay remoto configurado o falla el push, informar el bloqueo sin crear otro repositorio.

## Orden de entrega

1. Crear Next.js App Router con TypeScript y Tailwind en esta carpeta. Inicializar aquí Git con `.gitignore` y publicar el único repositorio.
2. Lograr que, **sin login**, se escriba un usuario de GitHub y aparezcan sus repos propios, públicos, sin forks, no archivados y con `size > 0`.
3. Analizar un repo con `revive`, persistir el resultado en Supabase y mostrar un siguiente paso y un prompt copiable.
4. Desplegar en Vercel y comprobar la URL pública en móvil. Poner título, descripción e icono antes de enviar.
5. Solo si queda tiempo: login GitHub y `/muro` con Realtime. No sacrificar el flujo principal.

## Seguridad y tecnología

- Supabase Postgres con RLS; Edge Function Deno para el análisis. Auth GitHub y Realtime solo cuando el flujo principal funcione.
- GitHub REST API para repos públicos. Si se usa `GITHUB_TOKEN`, será de solo lectura y permanecerá en el servidor. No usar el `provider_token` de OAuth.
- OpenAI API solo desde la Edge Function, con salida estructurada y modelo pequeño. `OPENAI_API_KEY`, `GITHUB_TOKEN` y `SUPABASE_SERVICE_ROLE_KEY` nunca llevan prefijo `NEXT_PUBLIC_`.
- En el navegador solo `NEXT_PUBLIC_SUPABASE_URL` y la clave publicable (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, o la `anon` heredada si ya se usa). No autorizar con `user_metadata`.
- Validar entradas y limitar uso de la función pública. No exponer datos privados ni secretos en respuestas, logs o repositorio.
- Mantener código sencillo y mensajes en español. Ejecutar build/typecheck y probar manualmente el flujo principal; evitar pruebas que solo repliquen la implementación.

## Contratos funcionales

**Repositorios:** usar `pushed_at` y días completos desde el último push: activo `< 14`, en pausa `14–60`, abandonado `> 60`. Si faltan datos, mostrar estado desconocido.

**Despliegue:** revisar `homepage` y `GET /repos/{owner}/{repo}/deployments`. Si hay URL válida, comprobarla desde servidor con timeout de 5 s. Mostrar `en línea`, `caído` o `sin verificar` sin bloquear el tablero.

**Edge Function `revive`:** entrada `{ owner, repo }` validada. Solo repos públicos. Usar caché de `revivals` si el análisis tiene menos de una hora. Si no, leer README (máx. 6000 caracteres), `package.json`, últimos 15 commits, hasta 10 issues abiertos y archivos raíz. Limitar tamaño y tiempo de las llamadas externas. Salida JSON en español: `{ stack: string[], en_que_ibas: string, que_falta: string[], paso_de_hoy: string, prompt_para_ia: string, epitafio: string }`. Basarse solo en evidencia; reconocer si es insuficiente. Guardar y devolver el registro. Si GitHub u OpenAI falla o supera 20 s, responder con error recuperable.

**Tabla `revivals`:** `id`, `user_id` nullable, `gh_user`, `repo`, `days_dead`, `deploy_url`, `deploy_status`, `result` jsonb, `epitaph`, `created_at`. Habilitar RLS; lectura solo de datos destinados a la interfaz pública y escritura solo desde la función con credencial de servidor. Realtime solo si se implementa `/muro`.

**Pantallas:** `/` búsqueda anónima y login opcional; `/u/[user]` tablero por actividad; `/r/[id]` análisis y botón de copiar prompt; `/muro` feed del salón solo si queda tiempo.

## Terminado significa

Una persona sin login introduce un usuario público, ve repos reales, abre uno, obtiene un análisis persistido en Supabase y copia el siguiente paso. La URL de Vercel carga en móvil, el repositorio es público y los secretos no aparecen en Git ni en el cliente. Revisar [reglas.md](reglas.md) antes del envío.
