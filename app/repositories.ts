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

const GH_HEADERS = { Accept: "application/vnd.github+json", "User-Agent": "Remindev" };

export type RepositoryDetail = GitHubRepository & {
  full_name: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  topics?: string[];
  homepage: string | null;
  owner: { login: string; avatar_url: string; html_url: string };
};

export function isRepoName(value: string) {
  return value.length <= 100 && /^[A-Za-z0-9._-]+$/.test(value) && value !== "." && value !== "..";
}

export async function getRepository(owner: string, repo: string) {
  const response = await fetch("https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo), {
    headers: GH_HEADERS, next: { revalidate: 600 }, signal: AbortSignal.timeout(8000),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("GitHub respondió con " + response.status);
  const data: RepositoryDetail = await response.json();
  return data.private ? null : data;
}

const STOP = new Set(["the", "and", "for", "with", "this", "that", "from", "your", "una", "para", "con", "los", "las", "del", "que", "app", "project", "proyecto", "simple", "using", "built", "made"]);

export async function getSimilarRepositories(repo: RepositoryDetail) {
  const topics = (repo.topics ?? []).slice(0, 2).map((topic) => "topic:" + topic);
  const words = (repo.description ?? repo.name.replace(/[-_.]/g, " "))
    .toLowerCase().replace(/[^a-z0-9áéíóúñ ]/g, " ").split(/\s+/)
    .filter((word) => word.length > 3 && !STOP.has(word)).slice(0, 3);
  const terms = topics.length ? topics : words;
  if (!terms.length) return [];
  const q = [...terms, repo.language ? "language:" + JSON.stringify(repo.language) : "", "stars:>20"].filter(Boolean).join(" ");
  const response = await fetch("https://api.github.com/search/repositories?per_page=8&sort=stars&q=" + encodeURIComponent(q), {
    headers: GH_HEADERS, next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return [];
  const data: { items: RepositoryDetail[] } = await response.json();
  return data.items.filter((item) => item.full_name.toLowerCase() !== repo.full_name.toLowerCase()).slice(0, 6);
}

export function compact(value: number) {
  return new Intl.NumberFormat("es", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}
