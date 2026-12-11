"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { revive, type ReviveError } from "../lib/revive";
import { Icon } from "./icons";

export function AnalyzeRepository({ owner, repo, autoStart = false, size = "sm" }: { owner: string; repo: string; autoStart?: boolean; size?: "sm" | "lg" }) {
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
    <div>
      <button type="button" disabled={pending || error?.retryable === false} onClick={() => void analyze()}
        className={"btn btn-primary" + (size === "sm" ? " btn-sm" : "")}>
        <Icon name={pending ? "loader" : "sparkles"} size={size === "sm" ? 15 : 17} className={pending ? "spin" : undefined} />
        <span className="btn-label">{pending ? "Analizando…" : error?.retryable ? "Reintentar" : "Analizar con IA"}</span>
      </button>
      {pending && <p role="status" className="sr-only">Analizando {repo}</p>}
      {error && <p role="alert" className="alert mt-2">{error.message}</p>}
    </div>
  );
}
