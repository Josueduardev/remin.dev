export function isGitHubUser(value: string) {
  return value.length <= 39 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(value);
}

export type GitHubRepository = {
  id: number;
  name: string;
  description: string | null;
  language: string | null;
  pushed_at: string | null;
  fork: boolean;
  archived: boolean;
  private: boolean;
  size: number;
};

export async function getDashboardRepositories(user: string) {
  const repos: GitHubRepository[] = [];
  let page = 1;
  while (true) {
    const response = await fetch(
      "https://api.github.com/users/" + encodeURIComponent(user) + "/repos?type=owner&sort=pushed&per_page=100&page=" + page,
      {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "Remindev" },
        next: { revalidate: 300 },
        signal: AbortSignal.timeout(8000),
      },
    );
    if (!response.ok) throw new Error("No pudimos leer los repositorios de GitHub.");
    const batch: GitHubRepository[] = await response.json();
    repos.push(...batch.filter((repo) => !repo.private));
    if (!response.headers.get("link")?.includes('rel="next"')) return repos;
    page += 1;
  }
}

export async function getPublicRepositories(user: string) {
  const response = await fetch(
    "https://api.github.com/users/" + encodeURIComponent(user) + "/repos?type=owner&sort=pushed&per_page=100",
    {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "Remindev" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    },
  );

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("GitHub respondió con " + response.status);

  const repos: GitHubRepository[] = await response.json();
  return repos.filter((repo) => !repo.fork && !repo.archived && !repo.private && repo.size > 0);
}

export function repoActivity(pushedAt: string | null, now: number) {
  const timestamp = pushedAt ? Date.parse(pushedAt) : NaN;
  if (!Number.isFinite(timestamp)) return { group: "Sin fecha", days: null };
  const days = Math.max(0, Math.floor((now - timestamp) / 86_400_000));
  return { group: days < 14 ? "Activos" : days <= 60 ? "En pausa" : "Abandonados", days };
}
