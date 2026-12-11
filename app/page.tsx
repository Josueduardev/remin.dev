import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "../components/icons";
import { Aurora, Brand, Logo, SiteNav } from "../components/site-chrome";
import { isGitHubUser } from "./repositories";

const steps = [
  ["Elige un repo", "Entra con GitHub y ve tus proyectos ordenados: activos, en pausa y abandonados."],
  ["Recibe el paso de hoy", "La IA lee commits, issues y README, y te dice en qué ibas y qué hacer ahora."],
  ["Sigue en tu editor", "Copia el prompt a tu agente de código y mira quién ya gana dinero con una idea parecida."],
];

const agents = [
  ["openai", "Codex"],
  ["claude", "Claude Code"],
  ["cursor", "Cursor"],
  ["windsurf", "Windsurf"],
  ["githubcopilot", "Copilot"],
];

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
        <h1 className="display reveal">Vuelve a tus<br /><span className="mark">proyectos</span> olvidados.</h1>
        <p className="lead reveal reveal-2">Elige un repo de GitHub y Remindev te dice en qué ibas y cuál es el siguiente paso.</p>
        <div className="hero-cta reveal reveal-2">
          <Link className="btn btn-primary" href="/dashboard"><Icon name="github" size={17} /> Empezar con GitHub</Link>
          <Link className="btn btn-ghost" href="/r/cba68fac-5d69-45ac-8dec-23e68a9f7415">Ver un ejemplo</Link>
        </div>
        <form action={goToUser} className="search reveal reveal-3" role="search">
          <Icon name="search" size={17} className="muted" />
          <label htmlFor="gh-user" className="sr-only">Usuario de GitHub</label>
          <input id="gh-user" name="user" placeholder="O busca un usuario de GitHub sin cuenta" autoComplete="off" spellCheck={false} />
          <button className="btn btn-dark btn-sm" type="submit" aria-label="Buscar usuario"><Icon name="arrowRight" size={16} /></button>
        </form>
        {error === "usuario" && <p role="alert" className="fineprint">Ese usuario de GitHub no es válido.</p>}
      </section>

      <div className="wrap logos" aria-label="Agentes de código compatibles">
        <span>Lleva el resultado a</span>
        {agents.map(([slug, name]) => <Logo key={slug} slug={slug} name={name} />)}
      </div>

      <section className="wrap section" id="como-funciona">
        <h2 className="h2">Así de simple.</h2>
        <div className="steps3">
          {steps.map(([title, body], i) => <div key={title}><b>{String(i + 1).padStart(2, "0")}</b><h3>{title}</h3><p>{body}</p></div>)}
        </div>
      </section>

      <section className="wrap faq split" style={{ paddingBottom: "5rem" }}>
        <h2 className="h2">Preguntas</h2>
        <div>
          <details><summary>¿Qué datos usa el análisis?</summary><p>README, commits recientes, issues abiertos y archivos del proyecto. Cada recomendación muestra su evidencia.</p></details>
          <details><summary>¿Necesito cuenta?</summary><p>No para explorar: busca cualquier usuario público. Con GitHub ves tus propios repos.</p></details>
          <details><summary>¿De dónde salen los ingresos de otros productos?</summary><p>Los genera la IA con información pública. Cada cifra dice si es pública o estimada.</p></details>
          <details><summary>¿Remindev cambia mi código?</summary><p>No. Solo lee y recomienda.</p></details>
        </div>
      </section>

      <footer className="wrap footer">
        <Brand />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1.4rem", alignItems: "center" }}>
          <Logo slug="supabase" name="Supabase" />
          <Logo slug="vercel" name="Vercel" />
          <a className="logo" href="https://github.com/Josueduardev/remin.dev"><i style={{ ["--src" as string]: "url(/logos/github.svg)" }} aria-hidden="true" />Código</a>
        </div>
      </footer>
    </main>
  );
}
