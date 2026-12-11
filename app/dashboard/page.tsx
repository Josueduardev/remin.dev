import Link from "next/link";
import { AnalyzeRepository } from "../../components/analyze-repository";
import { GitHubAuthButton } from "../../components/github-auth-button";
import { Icon } from "../../components/icons";
import { RepositoryDashboard, StatusPill } from "../../components/repository-dashboard";
import { Aurora, SiteNav } from "../../components/site-chrome";
import { getUser, isGoogleSignInEnabled } from "../../lib/supabase/server";
import { getDashboardRepositories, isGitHubUser, repoActivity } from "../repositories";

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ arranque?: string }> }) {
  const [user, googleEnabled] = await Promise.all([getUser(), isGoogleSignInEnabled()]);
  const { arranque } = await searchParams;
  const identity = user?.identities?.find((item) => item.provider === "github");
  const login = identity?.identity_data?.user_name ?? identity?.identity_data?.preferred_username ??
    (user?.app_metadata?.provider === "github" ? user.user_metadata.user_name : null);
  const handle = typeof login === "string" && isGitHubUser(login) ? login : null;
  const repos = user && handle ? await getDashboardRepositories(handle).catch(() => null) : null;
  const now = Date.now();
  const entries = repos?.map((repo) => ({ ...repo, ...repoActivity(repo.pushed_at, now) })) ?? [];
  const suggested = entries.filter((repo) => !repo.fork && !repo.archived && repo.size > 0)
    .sort((a, b) => (b.days ?? -1) - (a.days ?? -1))[0];
  const count = (group: string) => entries.filter((repo) => repo.group === group).length;

  return (
    <main className="page">
      <Aurora />
      <SiteNav links={false} />
      <section className="wrap dash-head">
        <div className="reveal">
          <p className="kicker"><span className="dot" /> {handle ? "@" + handle : "Espacio de trabajo"}</p>
          <h1 className="dash-title mt-3">Mis proyectos</h1>
          {!user && <p className="lead" style={{ marginInline: 0 }}>Conecta GitHub para ver tus repos ordenados por actividad y elegir cuál revivir.</p>}
          {user && !handle && <p className="lead" style={{ marginInline: 0 }}>Vincula tu cuenta de GitHub para encontrar tus proyectos.</p>}
        </div>
        {user && handle && repos && (
          <div className="stats reveal reveal-2">
            <div className="stat"><b>{entries.length}</b><span>repos públicos</span></div>
            <div className="stat"><b style={{ color: "var(--good)" }}>{count("Activos")}</b><span>activos</span></div>
            <div className="stat"><b style={{ color: "var(--warn)" }}>{count("En pausa")}</b><span>en pausa</span></div>
            <div className="stat"><b style={{ color: "var(--dead)" }}>{count("Abandonados")}</b><span>abandonados</span></div>
          </div>
        )}
      </section>

      {!user && (
        <section className="wrap reveal reveal-2" style={{ display: "flex", flexWrap: "wrap", gap: ".6rem" }}>
          <GitHubAuthButton allowGoogle={googleEnabled} />
          <Link href="/u/octocat" className="btn btn-ghost btn-sm">Explorar sin cuenta <Icon name="arrowRight" size={15} /></Link>
        </section>
      )}
      {user && !handle && <section className="wrap"><GitHubAuthButton connectGitHub /></section>}

      {user && handle && (
        <section className="wrap">
          {suggested && (
            <div className="spotlight reveal reveal-3">
              <div>
                <p className="kicker"><Icon name="target" size={14} /> Proyecto sugerido para hoy</p>
                <h2 className="mt-3"><Link href={"/p/" + encodeURIComponent(handle) + "/" + encodeURIComponent(suggested.name)}>{suggested.name}</Link></h2>
                <p className="muted mt-2" style={{ display: "flex", gap: ".6rem", alignItems: "center", flexWrap: "wrap" }}>
                  <StatusPill group={suggested.group} />
                  {suggested.days === null ? "Sin fecha de push" : "Último push hace " + suggested.days + " días"}
                </p>
              </div>
              <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
                <AnalyzeRepository owner={handle} repo={suggested.name} autoStart={arranque === "1"} size="lg" />
                <Link className="btn btn-ghost" href={"/p/" + encodeURIComponent(handle) + "/" + encodeURIComponent(suggested.name)}>Ver insights <Icon name="trending" size={16} /></Link>
              </div>
            </div>
          )}
          {repos ? <RepositoryDashboard owner={handle} repos={entries} /> : <p role="alert" className="alert">GitHub no respondió. Recarga para intentarlo de nuevo.</p>}
          <p className="note" style={{ marginTop: "2rem" }}><Icon name="lock" size={14} /> Por ahora leemos solo repos públicos. Los privados llegarán con una GitHub App de solo lectura.</p>
        </section>
      )}
    </main>
  );
}
