import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AnalyzeRepository } from "../../../../components/analyze-repository";
import { Icon } from "../../../../components/icons";
import { StatusPill } from "../../../../components/repository-dashboard";
import { Aurora, SiteNav } from "../../../../components/site-chrome";
import type { Revival } from "../../../../lib/revive";
import { createClient } from "../../../../lib/supabase/server";
import { compact, getRepository, getSimilarRepositories, isGitHubUser, isRepoName, repoActivity, type RepositoryDetail } from "../../../repositories";

type Params = { params: Promise<{ owner: string; repo: string }> };

type Insights = {
  categoria: string;
  mercado: string;
  modelos: string[];
  comparables: { nombre: string; dominio: string; que_hace: string; ingresos: string; tipo_cifra: "publico" | "estimado"; modelo: string }[];
  oportunidad: string;
  confianza: string;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { owner, repo } = await params;
  if (!isGitHubUser(owner) || !isRepoName(repo)) return { title: "Proyecto no encontrado", robots: { index: false } };
  const title = `${owner}/${repo}: insights, proyectos similares y siguiente paso`;
  const description = `Qué construyeron otros con una idea parecida a ${owner}/${repo}, cuánto generan y cómo retomarlo hoy con IA.`;
  return { title, description, alternates: { canonical: `/p/${owner}/${repo}` }, openGraph: { title, description, url: `/p/${owner}/${repo}`, images: ["/opengraph-image"] } };
}

async function getInsights(owner: string, repo: string): Promise<Insights | null> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!base || !key) return null;
  try {
    const response = await fetch(`${base}/functions/v1/insights?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`, {
      headers: { apikey: key }, next: { revalidate: 86400 }, signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) return null;
    return (await response.json()).insights ?? null;
  } catch {
    return null;
  }
}

async function MarketInsights({ owner, repo }: { owner: string; repo: string }) {
  const insights = await getInsights(owner, repo);
  if (!insights) return <p className="note"><Icon name="info" size={14} /> No pudimos generar los insights de mercado ahora. Recarga en un momento.</p>;
  return (
    <>
      <div className="market">
        <div><span>Categoría</span><b style={{ fontSize: "clamp(1.3rem,2.4vw,1.8rem)" }}>{insights.categoria}</b></div>
        <div><span>Comparables que ya facturan</span><b>{insights.comparables.length}</b></div>
        <div><span>Confianza del análisis</span><b style={{ textTransform: "capitalize" }}>{insights.confianza}</b></div>
      </div>
      <p className="lead" style={{ marginInline: 0, maxWidth: "60rem" }}>{insights.mercado} {insights.oportunidad}</p>
      <ul className="similar mt-6">
        {insights.comparables.map((item, i) => (
          <li className="sim" key={item.nombre} style={{ ["--i" as string]: i }}>
            {item.dominio
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={`https://www.google.com/s2/favicons?domain=${item.dominio}&sz=96`} alt="" loading="lazy" />
              : <span className="step-ico"><Icon name="dollar" size={20} /></span>}
            <div><h3>{item.nombre}</h3><p>{item.que_hace} · {item.modelo}</p></div>
            <div className="sim-extra">
              <span className="money">{item.ingresos}</span><br />
              <span className="pill" style={{ marginTop: ".3rem" }}>{item.tipo_cifra === "publico" ? "Cifra pública" : "Estimado"}</span>
            </div>
            <div className="sim-extra">
              {item.dominio && <a className="btn btn-ghost btn-sm" href={`https://${item.dominio}`} target="_blank" rel="noopener noreferrer">Visitar <Icon name="arrowUpRight" size={14} /></a>}
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-8">
        <p className="kicker"><Icon name="dollar" size={14} /> Cómo podrías monetizarlo</p>
        <ul className="steps mt-3">
          {insights.modelos.map((model) => <li className="step" key={model} style={{ gridTemplateColumns: "2rem 1fr", padding: "1rem 0" }}><Icon name="check" size={18} style={{ color: "var(--accent)" }} /><span>{model}</span></li>)}
        </ul>
      </div>
      <p className="note"><Icon name="info" size={14} /> Cifras generadas con IA a partir de información pública. Las marcadas como &quot;Estimado&quot; son aproximaciones; verifícalas antes de decidir.</p>
    </>
  );
}

function SimilarList({ items }: { items: RepositoryDetail[] }) {
  if (!items.length) return <p className="note"><Icon name="info" size={14} /> GitHub no devolvió proyectos similares para este repo.</p>;
  return (
    <ul className="similar">
      {items.map((item, i) => (
        <li className="sim" key={item.id} style={{ ["--i" as string]: i }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.owner.avatar_url + "&s=96"} alt="" loading="lazy" />
          <div>
            <h3><a href={item.html_url} target="_blank" rel="noopener noreferrer">{item.full_name}</a></h3>
            <p>{item.description || "Sin descripción"}</p>
          </div>
          <div className="sim-extra row-meta">
            <Icon name="star" size={14} /> {compact(item.stargazers_count)}
            <span style={{ marginLeft: ".5rem", display: "inline-flex", gap: ".3rem", alignItems: "center" }}><Icon name="fork" size={14} /> {compact(item.forks_count)}</span>
          </div>
          <div className="sim-extra" style={{ display: "flex", gap: ".4rem", flexWrap: "wrap" }}>
            <a className="btn btn-dark btn-sm" href={item.owner.html_url} target="_blank" rel="noopener noreferrer"><Icon name="userPlus" size={14} /> Seguir</a>
            <a className="btn btn-ghost btn-sm" href={item.html_url} target="_blank" rel="noopener noreferrer"><Icon name="star" size={14} /> Repo</a>
          </div>
        </li>
      ))}
    </ul>
  );
}

function Loading({ label }: { label: string }) {
  return <p className="note" role="status"><Icon name="loader" size={14} className="spin" /> {label}</p>;
}

export default async function ProjectPage({ params }: Params) {
  const { owner, repo } = await params;
  if (!isGitHubUser(owner) || !isRepoName(repo)) notFound();
  const detail = await getRepository(owner, repo).catch(() => undefined);
  if (detail === null) notFound();
  if (!detail) {
    return <main className="page"><Aurora /><SiteNav links={false} /><section className="wrap section"><h1 className="h2">GitHub no respondió.</h1><p className="lead" style={{ marginInline: 0 }}>Recarga en un momento.</p></section></main>;
  }

  const supabase = await createClient();
  const [similar, { data: revival }] = await Promise.all([
    getSimilarRepositories(detail).catch(() => []),
    supabase.from("revivals").select("id, result, created_at").eq("visibility", "public").ilike("gh_user", detail.owner.login).ilike("repo", detail.name)
      .order("created_at", { ascending: false }).limit(1).maybeSingle<Pick<Revival, "id" | "result" | "created_at">>(),
  ]);
  const activity = repoActivity(detail.pushed_at, Date.now());
  const analyzable = !detail.fork && !detail.archived && detail.size > 0;

  return (
    <main className="page">
      <Aurora />
      <SiteNav links={false} />

      <section className="wrap proj-hero">
        <div className="reveal">
          <nav className="crumbs" aria-label="Ruta">
            <Link href="/dashboard"><Icon name="arrowLeft" size={14} /> Dashboard</Link><span>/</span>
            <Link href={"/u/" + encodeURIComponent(detail.owner.login)}>@{detail.owner.login}</Link>
          </nav>
          <h1 className="proj-title">{detail.name}</h1>
          <p className="lead" style={{ marginInline: 0 }}>{detail.description || "Este repo no tiene descripción todavía."}</p>
          <div className="options">
            {analyzable && <AnalyzeRepository owner={detail.owner.login} repo={detail.name} size="lg" />}
            {revival && <Link className="btn btn-ghost" href={"/r/" + revival.id}><Icon name="file" size={16} /> Último análisis</Link>}
            <a className="btn btn-ghost" href={detail.html_url} target="_blank" rel="noopener noreferrer"><Icon name="github" size={16} /> Abrir en GitHub</a>
            {detail.homepage && /^https?:\/\//.test(detail.homepage) && <a className="btn btn-ghost" href={detail.homepage} target="_blank" rel="noopener noreferrer"><Icon name="arrowUpRight" size={16} /> Demo</a>}
          </div>
        </div>
        <div className="facts reveal reveal-2">
          <div className="fact"><span><Icon name="flag" size={13} /> Estado</span><b><StatusPill group={activity.group} /></b></div>
          <div className="fact"><span><Icon name="clock" size={13} /> Último push</span><b>{activity.days === null ? "—" : activity.days + " días"}</b></div>
          <div className="fact"><span><Icon name="star" size={13} /> Estrellas</span><b>{compact(detail.stargazers_count)}</b></div>
          <div className="fact"><span><Icon name="fork" size={13} /> Forks</span><b>{compact(detail.forks_count)}</b></div>
          <div className="fact"><span><Icon name="code" size={13} /> Lenguaje</span><b>{detail.language ?? "—"}</b></div>
          <div className="fact"><span><Icon name="list" size={13} /> Issues abiertos</span><b>{detail.open_issues_count}</b></div>
        </div>
      </section>

      {revival && (
        <section className="wrap reveal reveal-3">
          <div className="band">
            <p className="kicker" style={{ color: "inherit", opacity: .7 }}><Icon name="target" size={14} /> Paso de hoy</p>
            <p className="today mt-4">{revival.result.paso_de_hoy}</p>
            <div className="hero-cta" style={{ justifyContent: "flex-start" }}>
              <Link className="btn btn-primary" href={"/r/" + revival.id}>Ver análisis completo <Icon name="arrowRight" size={16} /></Link>
            </div>
          </div>
        </section>
      )}

      <section className="wrap section" style={{ paddingBottom: "2rem" }}>
        <div className="insights-head">
          <div><p className="kicker"><Icon name="trending" size={14} /> Insights de mercado</p><h2 className="h2 mt-3">Quién ya hace dinero con esta idea.</h2></div>
        </div>
        <Suspense fallback={<Loading label="La IA está buscando productos comparables…" />}>
          <MarketInsights owner={detail.owner.login} repo={detail.name} />
        </Suspense>
      </section>

      <section className="wrap section" style={{ paddingTop: "2rem" }}>
        <div className="insights-head">
          <div><p className="kicker"><Icon name="users" size={14} /> En GitHub</p><h2 className="h2 mt-3">Proyectos similares. Síguelos.</h2></div>
          <p className="muted" style={{ maxWidth: "28rem" }}>Repos públicos con temas, lenguaje o palabras clave parecidas, ordenados por estrellas.</p>
        </div>
        <SimilarList items={similar} />
      </section>
    </main>
  );
}
