import Link from "next/link";
import { AnalyzeRepository } from "../../../components/analyze-repository";
import { getPublicRepositories, isGitHubUser, repoActivity } from "../../repositories";

export default async function RepositoriesPage({ params }: { params: Promise<{ user: string }> }) {
  const { user } = await params;
  const repos = isGitHubUser(user) ? await getPublicRepositories(user).catch(() => undefined) : null;
  const now = Date.now();
  const entries = repos?.map((repo) => ({ ...repo, ...repoActivity(repo.pushed_at, now) })) ?? [];

  return (
    <main className="mx-auto min-h-screen max-w-5xl space-y-10 px-6 py-8 sm:px-12">
      <Link href="/" className="inline-block text-sm text-[var(--muted)] hover:text-white">← Buscar otro usuario</Link>
      <header>
        <h1 className="break-all text-4xl font-semibold tracking-tight sm:text-5xl">@{user}</h1>
        <p className="mt-3 text-[var(--muted)]">Repositorios públicos · hasta 100 de los más recientes</p>
      </header>
      {repos === null && <p>No encontramos ese usuario de GitHub.</p>}
      {repos === undefined && <p>GitHub no respondió. Intenta de nuevo en un momento.</p>}
      {repos?.length === 0 && <p>Este usuario no tiene repositorios públicos que coincidan.</p>}
      {["Abandonados", "En pausa", "Activos", "Sin fecha"].map((group) => {
        const matching = entries.filter((repo) => repo.group === group);
        if (matching.length === 0) return null;
        return (
          <section key={group}>
            <h2 className="mb-4 text-xl font-semibold">{group} <span className="ml-2 text-sm text-[var(--muted)]">{matching.length}</span></h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {matching.map((repo) => (
                <li key={repo.id} className="min-w-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-5">
                  <a href={"https://github.com/" + user + "/" + encodeURIComponent(repo.name)} className="break-words font-semibold hover:underline">{repo.name} ↗</a>
                  {repo.description && <p className="mt-2 break-words text-sm text-[var(--muted)]">{repo.description}</p>}
                  <p className="mt-4 text-xs text-[var(--muted)]">{[repo.language, repo.days === null ? "Sin fecha de push" : "Último push hace " + (repo.days === 1 ? "1 día" : repo.days + " días")].filter(Boolean).join(" · ")}</p>
                  <AnalyzeRepository owner={user} repo={repo.name} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </main>
  );
}
