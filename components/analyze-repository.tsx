"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { revive, type ReviveError } from "../lib/revive";

export function AnalyzeRepository({ owner, repo, autoStart = false }: { owner: string; repo: string; autoStart?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ReviveError | null>(null);
  const started = useRef(false);

  const analyze = useCallback(async (automatic = false) => {
    setError(null);
    setPending(true);
    const response = await revive({ owner, repo });
    if (response.ok) {
      const path = "/r/" + encodeURIComponent(response.revival.id);
      if (automatic) {
        if (window.location.pathname === "/dashboard") router.replace(path);
      } else {
        router.push(path);
      }
      return;
    }
    setError(response.error);
    setPending(false);
  }, [owner, repo, router]);

  useEffect(() => {
    if (!autoStart || started.current) return;
    started.current = true;
    const marker = "remindev:arranque:" + owner + "/" + repo;
    try {
      if (sessionStorage.getItem(marker)) return;
      sessionStorage.setItem(marker, "1");
    } catch {
      // The component still runs at most once when storage is unavailable.
    }
    void analyze(true);
  }, [analyze, autoStart, owner, repo]);

  return (
    <div className="mt-5">
      <button type="button" disabled={pending || error?.retryable === false} onClick={() => void analyze()}
        className="rounded-md border border-[var(--border)] px-3 py-2 text-sm font-medium hover:bg-neutral-800 disabled:cursor-default disabled:opacity-65">
        {pending ? "Analizando…" : error?.retryable ? "Reintentar" : "Analizar"}
      </button>
      {pending && <p role="status" className="sr-only">Analizando {repo}</p>}
      {error && <p role="alert" className="mt-2 text-sm text-[var(--muted)]">{error.message}</p>}
    </div>
  );
}
