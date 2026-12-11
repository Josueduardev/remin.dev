import Link from "next/link";
import { GitHubAuthButton } from "../components/github-auth-button";

const steps = [
  ["01", "Encuentra lo que quedó en pausa", "Explora tus repos de GitHub por actividad. Ve qué sigue activo y qué lleva tiempo sin recibir cambios."],
  ["02", "Recupera el contexto", "Remindev analiza commits, issues y documentación. Te muestra la evidencia que sustenta la recomendación."],
  ["03", "Continúa donde trabajas", "Copia el prompt o descarga el contexto en Markdown para llevarlo a Codex, Claude Code, Cursor u otro agente."],
];

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <main className="site">
      <header className="site-nav shell">
        <Link className="wordmark" href="/"><b aria-hidden="true">[&gt;]</b> remindev</Link>
        <nav aria-label="Navegación principal"><a href="#como-funciona">Cómo funciona</a><a href="#ejemplo">Ver ejemplo</a></nav>
        <GitHubAuthButton next="/dashboard" />
      </header>
      {error === "login" && <p role="alert" className="shell notice">No se pudo completar el acceso con GitHub. Inténtalo de nuevo.</p>}

      <section className="hero shell">
        <div className="hero-art" aria-hidden="true" />
        <div className="hero-content">
          <p className="eyebrow"><i /> TU ESPACIO DE TRABAJO EN GITHUB</p>
          <h1>Vuelve a tus<br /><em>proyectos.</em></h1>
          <p className="hero-description">Encuentra los repos que dejaste en pausa. La IA reconstruye el contexto y te propone un próximo paso que puedes llevar a tu editor.</p>
          <div className="hero-actions">
            <Link className="action action-primary" href="/dashboard">Abrir mi dashboard <span aria-hidden="true">↗</span></Link>
            <a className="action action-secondary" href="#ejemplo">Ver un análisis</a>
          </div>
        </div>
      </section>

      <div className="tool-strip shell"><span>Lleva el contexto a</span><strong>Codex</strong><strong>Claude Code</strong><strong>Cursor</strong><strong>Markdown</strong></div>

      <section className="shell workflow" id="como-funciona">
        <div className="section-heading"><p className="eyebrow">EL FLUJO</p><h2>De un repo en pausa<br />a un siguiente paso.</h2></div>
        <div className="step-grid">
          {steps.map(([number, title, body]) => <article key={number} className="feature-card"><span className="step-number">{number}</span><h3>{title}</h3><p>{body}</p></article>)}
        </div>
      </section>

      <section className="shell example-panel" id="ejemplo">
        <div className="example-art" aria-hidden="true" />
        <div className="example-content">
          <p className="eyebrow">UN ANÁLISIS REAL</p>
          <h2>Un consejo que puedes comprobar.</h2>
          <p>Mira cómo Remindev conecta la evidencia de un repositorio con un siguiente paso, criterios de éxito y un prompt que puedes usar.</p>
          <Link className="action action-secondary" href="/r/cba68fac-5d69-45ac-8dec-23e68a9f7415">Ver ejemplo de análisis <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="shell explore">
        <div><p className="eyebrow">TU SIGUIENTE PASO</p><h2>Abre tus proyectos.</h2></div>
        <div><Link className="action action-primary" href="/dashboard">Ir a mi dashboard ↗</Link></div>
      </section>

      <section className="shell faq">
        <h2>Preguntas frecuentes</h2>
        <details><summary>¿Qué datos usa el análisis?</summary><p>El análisis usa información del repositorio, como el README, los commits recientes y los issues. Cada recomendación incluye evidencia para que puedas revisarla.</p></details>
        <details><summary>¿Necesito iniciar sesión?</summary><p>Inicia sesión con GitHub para abrir tu dashboard y encontrar tus proyectos automáticamente. Puedes ver el análisis de ejemplo sin cuenta.</p></details>
        <details><summary>¿Remindev modifica mi código?</summary><p>Remindev lee el repositorio y genera recomendaciones. Tú decides si quieres aplicar el siguiente paso en tu editor.</p></details>
      </section>
      <footer className="shell site-footer"><Link className="wordmark" href="/"><b aria-hidden="true">[&gt;]</b> remindev</Link><a href="https://github.com/Josueduardev/remindev">Código en GitHub ↗</a></footer>
    </main>
  );
}
