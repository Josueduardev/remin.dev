"use client";

import { useState } from "react";
import { AnalyzeRepository } from "./analyze-repository";
import type { GitHubRepository } from "../app/repositories";

type Repository = GitHubRepository & { group: string; days: number | null };
const groups = ["Todos", "Abandonados", "En pausa", "Activos", "Sin fecha"] as const;

export function RepositoryDashboard({ owner, repos }: { owner: string; repos: Repository[] }) {
  const [group, setGroup] = useState<(typeof groups)[number]>("Todos");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(24);
  const term = query.trim().toLowerCase();
  const filtered = repos.filter((repo) => (group === "Todos" || repo.group === group) &&
    (!term || [repo.name, repo.description, repo.language].some((value) => value?.toLowerCase().includes(term))));

  return (
    <>
      <div className="dashboard-controls">
        <div className="filter-tabs" aria-label="Filtrar repositorios por actividad">
          {groups.map((item) => <button type="button" key={item} aria-pressed={group === item} onClick={() => { setGroup(item); setLimit(24); }}>{item} <span>{item === "Todos" ? repos.length : repos.filter((repo) => repo.group === item).length}</span></button>)}
        </div>
        <label className="sr-only" htmlFor="repo-filter">Buscar en mis repositorios</label>
        <input id="repo-filter" className="dashboard-filter" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} placeholder="Buscar proyecto…" />
      </div>
      {filtered.length === 0 && <p className="notice" role="status">No hay repositorios que coincidan.</p>}
      <ul className="project-grid">
        {filtered.slice(0, limit).map((repo) => (
          <li className="project-card" key={repo.id}>
            <div className="project-meta"><span>{repo.group}</span>{repo.language && <span>{repo.language}</span>}</div>
            <h2><a href={"https://github.com/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo.name)}>{repo.name} ↗</a></h2>
            {repo.description && <p>{repo.description}</p>}
            <div className="project-meta">{repo.days === null ? "Sin fecha de push" : "Último push · " + repo.days + (repo.days === 1 ? " día" : " días")}</div>
            {!repo.fork && !repo.archived && repo.size > 0 ? <AnalyzeRepository owner={owner} repo={repo.name} /> : <p className="project-meta">Análisis no disponible para este repositorio.</p>}
          </li>
        ))}
      </ul>
      {filtered.length > limit && <button className="action action-secondary mt-5" type="button" onClick={() => setLimit(limit + 24)}>Ver más repositorios</button>}
    </>
  );
}
