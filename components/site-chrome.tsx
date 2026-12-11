"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { GitHubAuthButton } from "./github-auth-button";

export function Aurora() {
  return <div className="aurora" aria-hidden="true" />;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<string | null>(null);
  useEffect(() => setTheme(document.documentElement.dataset.theme ?? "light"), []);
  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("remindev-theme", next); } catch { /* storage unavailable */ }
    setTheme(next);
  }
  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}>
      <Icon name={theme === "dark" ? "sun" : "moon"} size={17} />
    </button>
  );
}

export function Brand() {
  return <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true" style={{ background: "url('/icon.svg') center / contain no-repeat" }} />remindev</Link>;
}

export function SiteNav({ links = true }: { links?: boolean }) {
  return (
    <header className="wrap nav">
      <Brand />
      {links && <nav className="nav-links" aria-label="Navegación principal"><a href="/#como-funciona">Cómo funciona</a><Link href="/r/cba68fac-5d69-45ac-8dec-23e68a9f7415">Ejemplo</Link><Link href="/dashboard">Mis proyectos</Link></nav>}
      <div className="nav-right"><ThemeToggle /><GitHubAuthButton next="/dashboard" /></div>
    </header>
  );
}

export function Logo({ slug, name }: { slug: string; name: string }) {
  return <span className="logo"><i style={{ ["--src" as string]: `url(/logos/${slug}.svg)` }} aria-hidden="true" />{name}</span>;
}
