"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "./icons";
import type { GitHubRepository } from "../app/repositories";

type Repository = GitHubRepository & { group: string; days: number | null };
const groups = ["Todos", "Abandonados", "En pausa", "Activos", "Sin fecha"] as const;

export function StatusPill({ group }: { group: string }) {
  const tone = group === "Activos" ? "good" : group === "En pausa" ? "warn" : group === "Abandonados" ? "dead" : "none";
  return <span className={"pill pill-" + tone}><i />{group}</span>;
}

export function RepositoryDashboard({ owner, repos }: { owner: string; repos: Repository[] }) {
  const [group, setGroup] = useState<(typeof groups)[number]>("Todos");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(30);
  const term = query.trim().toLowerCase();
  const filtered = repos.filter((repo) => (group === "Todos" || repo.group === group) &&
    (!term || [repo.name, repo.description, repo.language].some((value) => value?.toLowerCase().includes(term))));

  return (
    <>
      <div className="toolbar">
        <div className="tabs" aria-label="Filtrar repositorios por actividad">
          {groups.map((item) => (
            <button type="button" className="tab" key={item} aria-pressed={group === item} onClick={() => { setGroup(item); setLimit(30); }}>
              {item} <small>{item === "Todos" ? repos.length : repos.filter((repo) => repo.group === item).length}</small>
            </button>
          ))}
        </div>
        <label className="filter">
          <Icon name="search" size={16} className="muted" />
          <span className="sr-only">Buscar en mis repositorios</span>
          <input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(30); }} placeholder="Buscar proyecto…" />
        </label>
      </div>
      {filtered.length === 0 && <p className="muted" style={{ padding: "2rem 0" }} role="status">No hay repositorios que coincidan.</p>}
      <ul className="rows">
        {filtered.slice(0, limit).map((repo, i) => {
          const href = "/p/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo.name);
          return (
            <li className="row" key={repo.id} style={{ ["--i" as string]: Math.min(i, 12) }}>
              <div className="row-name">
                <Link href={href}>{repo.name}</Link>
                <p>{repo.description || "Sin descripción"}</p>
              </div>
              <div className="row-meta hide-sm"><StatusPill group={repo.group} /></div>
              <div className="row-meta hide-sm">
                {repo.language && <><Icon name="code" size={14} /> {repo.language}</>}
                <span style={{ marginLeft: ".6rem", display: "inline-flex", gap: ".3rem", alignItems: "center" }}><Icon name="clock" size={14} />{repo.days === null ? "—" : repo.days + " d"}</span>
              </div>
              <div className="row-actions">
                <Link className="btn btn-ghost btn-sm" href={href} aria-label={"Abrir " + repo.name}><span className="btn-label">Abrir</span> <Icon name="arrowRight" size={15} /></Link>
              </div>
            </li>
          );
        })}
      </ul>
      {filtered.length > limit && <div style={{ textAlign: "center", marginTop: "1.5rem" }}><button className="btn btn-ghost" type="button" onClick={() => setLimit(limit + 30)}>Ver más repositorios</button></div>}
    </>
  );
}
