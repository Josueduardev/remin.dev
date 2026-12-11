import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon, type IconName } from "../components/icons";
import { Aurora, Brand, SiteNav } from "../components/site-chrome";
import { isGitHubUser } from "./repositories";

const steps: [IconName, string, string][] = [
  ["folder", "Encuentra lo que quedó en pausa", "Tus repos ordenados por actividad: activos, en pausa y abandonados. Sin abrir pestañas."],
  ["sparkles", "Recupera el contexto con IA", "Remindev lee commits, issues, README y manifest, y te dice en qué ibas con evidencia que puedes comprobar."],
  ["trending", "Mira qué hicieron otros", "Proyectos similares, cuántas estrellas juntaron y cómo monetizan ideas parecidas. Sigue a quien ya lo logró."],
  ["terminal", "Continúa en tu agente", "Un prompt listo para Codex, Claude Code o Cursor, o el contexto completo en Markdown."],
];

const tools = ["Codex", "Claude Code", "Cursor", "Windsurf", "Copilot", "Markdown", "Supabase", "Vercel"];

async function goToUser(formData: FormData) {
  "use server";
  const user = String(formData.get("user") ?? "").trim().replace(/^@/, "").replace(/^https?:\/\/github\.com\//i, "").split("/")[0];
  redirect(isGitHubUser(user) ? "/u/" + encodeURIComponent(user) : "/?error=usuario");
}

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <main className="page">
      <Aurora />
      <SiteNav />
      {error === "login" && <p role="alert" className="wrap alert mt-4">No se pudo completar el acceso con GitHub. Inténtalo de nuevo.</p>}

      <section className="wrap hero">
        <p className="kicker reveal"><span className="dot" /> Hecho en Supabase Builder Day</p>
        <h1 className="display reveal reveal-2">Vuelve a tus<br /><span className="mark">proyectos</span><br />olvidados.</h1>
        <p className="lead reveal reveal-3">Remindev revisa tus repos de GitHub, te dice en qué ibas, qué falta y el paso de hoy. Además te muestra quién ya construyó algo parecido y cuánto está generando.</p>
        <div className="hero-cta reveal reveal-3">
          <Link className="btn btn-primary" href="/dashboard"><Icon name="github" size={17} /> Abrir mi dashboard</Link>
          <a className="btn btn-ghost" href="#ejemplo">Ver un análisis <Icon name="arrowRight" size={16} /></a>
        </div>
        <form action={goToUser} className="search reveal reveal-3" role="search">
          <Icon name="search" size={18} className="muted" />
          <label htmlFor="gh-user" className="sr-only">Usuario de GitHub</label>
          <input id="gh-user" name="user" placeholder="o busca cualquier usuario: octocat" autoComplete="off" spellCheck={false} />
          <button className="btn btn-dark btn-sm" type="submit">Explorar <Icon name="arrowRight" size={15} /></button>
        </form>
        {error === "usuario" && <p role="alert" className="fineprint">Ese usuario de GitHub no es válido.</p>}
        <p className="fineprint">Gratis. Solo pedimos tu correo de GitHub; no tocamos tu código.</p>
      </section>

      <div className="marquee" aria-label="Compatible con">
        <div className="marquee-track">
          {[...tools, ...tools].map((tool, i) => <span key={i} aria-hidden={i >= tools.length}><Icon name="zap" size={15} /> {tool}</span>)}
        </div>
      </div>

      <section className="wrap section split" id="como-funciona">
        <div style={{ position: "sticky", top: "7rem" }}>
          <p className="kicker">Cómo funciona</p>
          <h2 className="h2 mt-4">De repo en pausa a siguiente paso en 20 segundos.</h2>
          <p className="lead" style={{ marginInline: 0 }}>Sin configurar nada. Inicias sesión con GitHub y eliges un proyecto.</p>
        </div>
        <div className="steps">
          {steps.map(([icon, title, body]) => (
            <article key={title} className="step">
              <span className="step-ico"><Icon name={icon} size={20} /></span>
              <div><h3>{title}</h3><p>{body}</p></div>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap" id="ejemplo">
        <div className="band">
          <p className="kicker" style={{ color: "inherit", opacity: .7 }}>Un análisis real</p>
          <h2 className="h2 mt-4" style={{ maxWidth: "16ch" }}>Un consejo que puedes comprobar.</h2>
          <p className="lead" style={{ marginInline: 0, maxWidth: "36rem" }}>Evidencia del repo, criterios de éxito y un prompt para tu agente de código. Todo en una página que puedes compartir.</p>
          <div className="hero-cta" style={{ justifyContent: "flex-start" }}>
            <Link className="btn btn-primary" href="/r/cba68fac-5d69-45ac-8dec-23e68a9f7415">Ver ejemplo <Icon name="arrowUpRight" size={16} /></Link>
            <Link className="btn btn-ghost" style={{ color: "var(--ink)" }} href="/u/octocat">Explorar @octocat</Link>
          </div>
        </div>
      </section>

      <section className="wrap section faq split">
        <h2 className="h2">Preguntas frecuentes</h2>
        <div>
          <details><summary>¿Qué datos usa el análisis?</summary><p>README, commits recientes, issues abiertos, archivos raíz y el manifest del proyecto. Cada recomendación muestra la evidencia en la que se basa.</p></details>
          <details><summary>¿Necesito iniciar sesión?</summary><p>No para explorar. Puedes buscar cualquier usuario público. Con GitHub abres tu dashboard y encuentras tus proyectos automáticamente.</p></details>
          <details><summary>¿De dónde salen los proyectos similares?</summary><p>De la búsqueda pública de GitHub, por tema, lenguaje y palabras clave de tu repo. Las cifras de ingresos son públicas o estimadas y se indican como tales.</p></details>
          <details><summary>¿Remindev modifica mi código?</summary><p>No. Solo lee y recomienda. Tú decides si aplicas el siguiente paso en tu editor.</p></details>
        </div>
      </section>

      <footer className="wrap footer"><Brand /><a className="btn btn-ghost btn-sm" href="https://github.com/Josueduardev/remindev"><Icon name="github" size={15} /> Código</a></footer>
    </main>
  );
}
