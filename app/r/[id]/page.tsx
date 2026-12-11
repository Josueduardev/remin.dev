import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon, type IconName } from "../../../components/icons";
import { RevivalActions } from "../../../components/revival-actions";
import { Aurora, SiteNav } from "../../../components/site-chrome";
import type { Revival } from "../../../lib/revive";
import { createClient } from "../../../lib/supabase/server";

function ResultList({ title, icon, items }: { title: string; icon: IconName; items: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="prose-block">
      <h2><Icon name={icon} size={14} /> {title}</h2>
      <ul>{items.map((item, index) => <li key={index}><Icon name="check" size={16} /><span>{item}</span></li>)}</ul>
    </section>
  );
}

const UUID_RE = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_RE.test(id)) return { title: "Análisis no encontrado", robots: { index: false } };
  const supabase = await createClient();
  const { data } = await supabase.from("revivals").select("gh_user, repo, visibility, epitaph, result").eq("id", id).maybeSingle<Revival>();
  if (!data) return { title: "Análisis no encontrado", robots: { index: false } };
  const title = `${data.gh_user}/${data.repo}: cómo retomarlo hoy`;
  const description = `Siguiente paso: ${data.result.paso_de_hoy}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/r/${id}` },
    openGraph: { type: "article", title, description, url: `/r/${id}`, images: ["/opengraph-image"] },
    robots: data.visibility === "public" ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function RevivalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.from("revivals").select("*").eq("id", id).maybeSingle<Revival>();
  if (error) {
    return (
      <main className="page"><Aurora /><SiteNav links={false} />
        <section className="wrap section"><h1 className="h2">No pudimos cargar el análisis.</h1><p className="lead" style={{ marginInline: 0 }}>Recarga la página para intentarlo de nuevo.</p><Link className="btn btn-ghost mt-6" href="/">Volver al inicio</Link></section>
      </main>
    );
  }
  if (!data) notFound();
  const { result } = data;
  const epitaph = data.epitaph || result.epitafio;
  const project = "/p/" + encodeURIComponent(data.gh_user) + "/" + encodeURIComponent(data.repo);

  return (
    <main className="page">
      <Aurora />
      <SiteNav links={false} />
      <section className="wrap" style={{ paddingBlock: "clamp(2.5rem,7vw,4.5rem) 2rem" }}>
        <nav className="crumbs reveal" aria-label="Ruta">
          <Link href="/dashboard"><Icon name="arrowLeft" size={14} /> Dashboard</Link><span>/</span>
          <Link href={"/u/" + encodeURIComponent(data.gh_user)}>@{data.gh_user}</Link><span>/</span>
          <Link href={project}>{data.repo}</Link>
        </nav>
        <h1 className="proj-title reveal reveal-2">{data.repo}</h1>
        <div className="options reveal reveal-3">
          {result.confianza && <span className="pill"><Icon name="target" size={13} /> Confianza {result.confianza}</span>}
          {result.stack?.length > 0 && <span className="pill"><Icon name="code" size={13} /> {result.stack.slice(0, 4).join(" · ")}</span>}
          <Link className="btn btn-ghost btn-sm" href={project}><Icon name="trending" size={14} /> Insights del proyecto</Link>
        </div>
      </section>
      <section className="wrap reveal reveal-3">
        <div className="band">
          <p className="kicker" style={{ color: "inherit", opacity: .7 }}><Icon name="zap" size={14} /> Paso de hoy</p>
          <p className="today mt-4">{result.paso_de_hoy}</p>
          <RevivalActions revival={data} />
        </div>
      </section>
      <section className="wrap section" style={{ paddingTop: "3rem" }}>
        {result.en_que_ibas && <section className="prose-block"><h2><Icon name="history" size={14} /> En qué ibas</h2><p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.65 }}>{result.en_que_ibas}</p></section>}
        <ResultList title="Qué falta" icon="list" items={result.que_falta} />
        <ResultList title="Criterios de éxito" icon="flag" items={result.criterios_exito} />
        <ResultList title="Evidencia" icon="search" items={result.evidencia} />
        {epitaph && <section className="prose-block"><h2><Icon name="quote" size={14} /> Epitafio</h2><p className="today" style={{ fontStyle: "italic", fontWeight: 500 }}>{epitaph}</p></section>}
        <section className="prose-block">
          <h2><Icon name="terminal" size={14} /> Prompt para tu agente</h2>
          <pre className="code">{result.prompt_para_ia}</pre>
        </section>
      </section>
    </main>
  );
}
