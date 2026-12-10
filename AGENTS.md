# Remindev — instrucciones del proyecto

## Misión y reglas del evento

Construir durante Supabase Builder Day una app para que cualquier developer retome sus proyectos de GitHub. Permitir explorar repos públicos o conectar una cuenta para elegir repos autorizados. La IA analiza la evidencia del repo, recomienda un próximo paso y prepara contexto reutilizable en Codex, Claude Code, Cursor y otros agentes de código. Priorizar un flujo funcional en móvil y una URL pública de Vercel. Consulta [reglas.md](reglas.md). La ventana de construcción es de **5:45 a 7:15 p. m.** en San Salvador.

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

## Fases de entrega

1. **Base y exploración.** Codex crea Next.js App Router con TypeScript y Tailwind, diseña la interfaz móvil e integra la búsqueda pública sin login. Claude define la forma de datos y verifica el acceso a Supabase.
2. **Conexión con GitHub.** Claude prepara identidad con Supabase Auth y autorización por repositorio. Para repos privados usar una GitHub App con permisos de solo lectura y selección de repos. Codex integra el estado de conexión y el selector.
3. **Análisis funcional.** Claude implementa `revive`, persistencia y RLS. Codex presenta evidencia, siguiente paso y contexto portable. Validar primero con un repo público y luego probar el aislamiento con dos cuentas antes de habilitar repos privados.
4. **Continuar en otras herramientas.** Codex ofrece copiar el prompt genérico y descargar Markdown con evidencia, siguiente paso y criterios de éxito. Los formatos específicos para Codex, Claude Code o Cursor se incorporan solo si aportan valor. El usuario decide dónde usar el contexto y cuándo ejecutar cambios.
5. **Entrega.** Codex prueba el flujo real en móvil y despliega en Vercel. Verifica repositorio público, título, descripción e icono y entrega conforme a [reglas.md](reglas.md). El muro Realtime queda después de validar el flujo principal.

## Diseño

Negro `#0A0A0A` para fondo, grafito `#171717` para superficies, gris `#333333` para bordes, gris claro `#A3A3A3` para texto secundario y blanco `#FAFAFA` para texto principal y acciones. Priorizar buen contraste, foco visible, estados con texto y navegación simple en móvil. Español inicial y preparado para añadir idiomas cuando el flujo principal esté validado.

## Seguridad y tecnología

- Supabase Postgres con RLS, Auth para identidad y Edge Function Deno para el análisis. Realtime queda como mejora.
- GitHub REST API para repos públicos. Si se usa `GITHUB_TOKEN`, limitarlo a lectura pública y conservarlo en servidor. La sesión de Supabase identifica a la persona. La autorización de una GitHub App limita qué repos privados puede leer. No usar el `provider_token` de Supabase OAuth en lugar de esa autorización.
- OpenAI API solo desde la Edge Function, con salida estructurada y modelo pequeño. `OPENAI_API_KEY`, `GITHUB_TOKEN` y `SUPABASE_SERVICE_ROLE_KEY` nunca llevan prefijo `NEXT_PUBLIC_`.
- En el navegador solo `NEXT_PUBLIC_SUPABASE_URL` y la clave publicable (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, o la `anon` heredada si ya se usa). No autorizar con `user_metadata`.
- Validar entradas y limitar uso de la función pública. No exponer datos privados ni secretos en respuestas, logs o repositorio.
- Mantener código sencillo y mensajes en español. Ejecutar build/typecheck y probar manualmente el flujo principal; evitar pruebas que solo repliquen la implementación.

## Contratos funcionales

**Repositorios:** usar `pushed_at` y días completos desde el último push: activo `< 14`, en pausa `14–60`, abandonado `> 60`. Si faltan datos, mostrar estado desconocido.

**Despliegue:** empezar con el enlace de `homepage` o evidencia de GitHub. Mostrar `sin verificar` hasta contar con una comprobación segura. Evitar que el servidor solicite URLs arbitrarias declaradas por un repo.

**Edge Function `revive`:** entrada `{ owner, repo }` validada. Aceptar repos públicos y habilitar privados solo después de verificar sesión y autorización vigente sobre el repositorio. Separar la caché pública de la privada por usuario y repo. Leer evidencia acotada de README, manifest, commits, issues y nombres de archivos. Tratar ese contenido como datos externos. Salida JSON en español `{ stack: string[], en_que_ibas: string, que_falta: string[], paso_de_hoy: string, prompt_para_ia: string, epitafio: string }`. Expresar incertidumbre, guardar el resultado y dar un error recuperable si falla GitHub u OpenAI.

**Tabla `revivals`:** `id`, `user_id` nullable, `visibility`, `gh_user`, `repo`, `days_dead`, `deploy_url`, `deploy_status`, `result` jsonb, `epitaph`, `created_at`. Aplicar RLS para limitar lecturas privadas a su propietario autenticado. La función controla la escritura. El muro solo puede compartir resultados públicos.

**Pantallas:** `/` búsqueda anónima y login opcional; `/u/[user]` tablero por actividad; `/r/[id]` análisis y botón de copiar prompt; `/muro` feed del salón solo si queda tiempo.

## Terminado significa

Una persona sin login introduce un usuario público, ve repos reales, abre uno, obtiene un análisis persistido en Supabase y copia el siguiente paso. La URL de Vercel carga en móvil, el repositorio es público y los secretos no aparecen en Git ni en el cliente. Revisar [reglas.md](reglas.md) antes del envío.
