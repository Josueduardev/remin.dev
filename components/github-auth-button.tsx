"use client";
// Botón de sesión con GitHub. Muestra "Entrar con GitHub" o el usuario y "Salir".
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient, signInWithGitHub } from "../lib/supabase/client";

export function GitHubAuthButton({ next = "/" }: { next?: string }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  if (user === undefined) return null;

  if (user) {
    const login = typeof user.user_metadata?.user_name === "string" ? user.user_metadata.user_name : "tu cuenta";
    return (
      <form action="/auth/signout" method="post" className="flex items-center gap-3 text-sm">
        <span className="text-[var(--muted)]">@{login}</span>
        <button type="submit" className="rounded-md border border-[var(--border)] px-3 py-1.5 hover:bg-[var(--surface)]">
          Salir
        </button>
      </form>
    );
  }

  return (
    <div className="text-sm">
      <button
        type="button"
        onClick={() => signInWithGitHub(next).catch((e: Error) => setError(e.message))}
        className="rounded-md bg-[#FAFAFA] px-3 py-1.5 font-medium text-[#0A0A0A] hover:opacity-90"
      >
        Entrar con GitHub
      </button>
      {error && <p role="alert" className="mt-2 text-[var(--muted)]">{error}</p>}
    </div>
  );
}
