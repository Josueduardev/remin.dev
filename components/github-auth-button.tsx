"use client";
// Botón de sesión con GitHub. Muestra "Entrar con GitHub" o el usuario y "Salir".
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient, linkGitHub, signInWithProvider } from "../lib/supabase/client";
import { Icon } from "./icons";

export function GitHubAuthButton({ next = "/dashboard", allowGoogle = false, connectGitHub = false }: { next?: string; allowGoogle?: boolean; connectGitHub?: boolean }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (user === undefined) return <span className="icon-btn" role="status" aria-label="Cargando sesión"><Icon name="loader" size={16} className="spin" /></span>;

  if (user && connectGitHub) {
    return <div className="mt-4">
      <button type="button" className="btn btn-primary" onClick={() => linkGitHub(next).catch((e: Error) => setError(e.message))}><Icon name="github" size={16} /> Conectar GitHub</button>
      {error && <p role="alert" className="alert">{error}</p>}
    </div>;
  }

  if (user) {
    const login = typeof user.user_metadata?.user_name === "string" ? "@" + user.user_metadata.user_name : "Mi cuenta";
    return (
      <form action="/auth/signout" method="post" className="flex items-center gap-3 text-sm">
        <span className="hidden font-semibold sm:inline">{login}</span>
        <button type="submit" className="icon-btn" aria-label="Cerrar sesión"><Icon name="logout" size={16} /></button>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <button
        type="button"
        onClick={() => signInWithProvider("github", next).catch((e: Error) => setError(e.message))}
        className="btn btn-dark btn-sm"
      >
        <Icon name="github" size={16} /> Entrar con GitHub
      </button>
      {allowGoogle && <button type="button" className="btn btn-ghost btn-sm" onClick={() => signInWithProvider("google", next).catch((e: Error) => setError(e.message))}>Entrar con Google</button>}
      {error && <p role="alert" className="alert">{error}</p>}
    </div>
  );
}
