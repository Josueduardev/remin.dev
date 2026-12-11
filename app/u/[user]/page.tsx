import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "../../../components/icons";
import { RepositoryDashboard } from "../../../components/repository-dashboard";
import { Aurora, SiteNav } from "../../../components/site-chrome";
import { getPublicRepositories, isGitHubUser, repoActivity } from "../../repositories";

export async function generateMetadata({ params }: { params: Promise<{ user: string }> }): Promise<Metadata> {
  const { user } = await params;
  if (!isGitHubUser(user)) return { title: "Usuario no válido", robots: { index: false } };
  const title = `Repos de @${user}: activos, en pausa y abandonados`;
  const description = `Revisa qué proyectos de @${user} en GitHub siguen activos, cuáles están en pausa y cuáles abandonados, y obtén con IA el siguiente paso para retomarlos.`;
  return {
    title,
    description,
    alternates: { canonical: `/u/${encodeURIComponent(user)}` },
    openGraph: { title, description, url: `/u/${encodeURIComponent(user)}`, images: ["/opengraph-image"] },
  };
}

export default async function RepositoriesPage({ params }: { params: Promise<{ user: string }> }) {
  const { user } = await params;
  const repos = isGitHubUser(user) ? await getPublicRepositories(user).catch(() => undefined) : null;
  const now = Date.now();
  const entries = repos?.map((repo) => ({ ...repo, ...repoActivity(repo.pushed_at, now) })) ?? [];

  return (
    <main className="page">
      <Aurora />
      <SiteNav links={false} />
      <section className="wrap dash-head">
        <div className="reveal">
          <Link href="/" className="crumbs"><Icon name="arrowLeft" size={14} /> Buscar otro usuario</Link>
          <h1 className="dash-title mt-3" style={{ overflowWrap: "anywhere" }}>@{user}</h1>
          <p className="muted mt-2">Repos públicos · hasta 100 de los más recientes</p>
        </div>
        {repos && repos.length > 0 && <div className="stats reveal reveal-2">
          <div className="stat"><b>{entries.length}</b><span>repos</span></div>
          <div className="stat"><b style={{ color: "var(--dead)" }}>{entries.filter((r) => r.group === "Abandonados").length}</b><span>abandonados</span></div>
        </div>}
      </section>
      <section className="wrap">
        {repos === null && <p className="alert">No encontramos ese usuario de GitHub.</p>}
        {repos === undefined && <p className="alert">GitHub no respondió. Intenta de nuevo en un momento.</p>}
        {repos?.length === 0 && <p className="muted">Este usuario no tiene repositorios públicos que coincidan.</p>}
        {repos && repos.length > 0 && <RepositoryDashboard owner={user} repos={entries} />}
      </section>
    </main>
  );
}
