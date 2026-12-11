import Link from "next/link";
import { AnalyzeRepository } from "../../components/analyze-repository";
import { GitHubAuthButton } from "../../components/github-auth-button";
import { RepositoryDashboard } from "../../components/repository-dashboard";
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

  return (
    <main className="site dashboard">
      <header className="site-nav shell">
        <Link className="wordmark" href="/"><b aria-hidden="true">[&gt;]</b> remindev</Link>
        {user && <GitHubAuthButton />}
      </header>
      <section className="shell dashboard-heading">
        <p className="eyebrow"><i /> ESPACIO DE TRABAJO</p>
        <h1>Mis proyectos</h1>
        {!user && <><p>Conecta tu cuenta de GitHub para ver tus proyectos y elegir cuál analizar.</p><GitHubAuthButton allowGoogle={googleEnabled} /></>}
        {user && handle && <p>Repositorios públicos de <strong>@{handle}</strong>. Selecciona un proyecto para recuperar el contexto.</p>}
        {user && !handle && <><p>Vincula tu cuenta de GitHub para encontrar tus proyectos.</p><GitHubAuthButton connectGitHub /></>}
      </section>
      {!user && <div className="shell"><Link href="/#ejemplo" className="action action-secondary">Ver un análisis de ejemplo ↗</Link></div>}
      {user && handle && (
        <section className="shell dashboard-body">
          {suggested && <div className="permissions-panel suggested-panel">
            <p className="eyebrow">PROYECTO SUGERIDO</p>
            <h2>{suggested.name}</h2>
            <p>{suggested.days === null ? "Recupera el contexto de este proyecto." : "Último push hace " + suggested.days + " días. Empieza por recuperar el contexto."}</p>
            <AnalyzeRepository owner={handle} repo={suggested.name} autoStart={arranque === "1"} />
          </div>}
          {repos ? <RepositoryDashboard owner={handle} repos={entries} /> : <p role="alert">GitHub no respondió. Recarga para intentarlo de nuevo.</p>}
          <div className="permissions-panel">
            <h2>Repositorios privados</h2>
            <p>Para seleccionar repos privados en GitHub, Remindev necesita una GitHub App de solo lectura. La conexión actual permite consultar tus repositorios públicos.</p>
          </div>
        </section>
      )}
    </main>
  );
}
