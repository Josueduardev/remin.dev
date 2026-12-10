"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { revive, type ReviveError } from "../lib/revive";

export function AnalyzeRepository({ owner, repo }: { owner: string; repo: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ReviveError | null>(null);

  async function analyze() {
    setError(null);
    setPending(true);
    const response = await revive({ owner, repo });
    if (response.ok) {
      router.push("/r/" + encodeURIComponent(response.revival.id));
      return;
    }
    setError(response.error);
    setPending(false);
  }

  return (
    <div className="mt-5">
      <button type="button" disabled={pending || error?.retryable === false} onClick={analyze}
        className="rounded-md border border-[var(--border)] px-3 py-2 text-sm font-medium hover:bg-neutral-800 disabled:cursor-default disabled:opacity-65">
        {pending ? "Analizando…" : error?.retryable ? "Reintentar" : "Analizar"}
      </button>
      {pending && <p role="status" className="sr-only">Analizando {repo}</p>}
      {error && <p role="alert" className="mt-2 text-sm text-[var(--muted)]">{error.message}</p>}
    </div>
  );
}
